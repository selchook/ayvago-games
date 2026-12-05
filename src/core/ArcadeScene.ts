import Phaser from 'phaser';
import { Hud, iconButton } from './ui';
import { t } from './i18n';
import { sdk } from './sdk';
import { net } from './net';
import { playSfx, type SfxConfig } from './audio';
import { MUSIC_VOLUME, playMusic, playTrack, restoreMusic } from './music';
import { addCrt, burst, popup } from './fx';
import { txt } from './theme';
import { currentGame } from './registry';
import { isModalOpen } from './modal';

export interface EndOptions {
  win?: boolean;
  /**
   * The player ended the run on purpose and keeps its score (END RUN, FINISH, banking a campaign
   * run): not a win (GHA_END sends won: false, no continue is offered), not a loss either, so the
   * result screen dresses it like a win (heading colour and jingle). A win needs a real victory.
   */
  banked?: boolean;
  /** Override the title shown on the result screen (already translated). */
  title?: string;
  /**
   * Protocol 2.9: the mode board this run belongs to, one of the ids under `platform.boards` in
   * game.json (the default board's own id, or none, is the default board). It picks the run's
   * local best and goes to the platform in GHA_END.
   */
  board?: string;
  /** Online: the round ended level (decides who starts the next round). */
  draw?: boolean;
  delay?: number;
}

/**
 * Base class for every game's play scene (scene key must be 'Play').
 * Implement `createGame()` and `updateGame(time, delta)`; the base handles HUD, score,
 * pause (button / Esc / P / tab hidden / host command), CRT overlay and the result screen.
 */
export abstract class ArcadeScene extends Phaser.Scene {
  score = 0;
  hud!: Hud;
  isOver = false;
  /** Seconds since this round started (excluding pauses). */
  elapsed = 0;

  constructor(key = 'Play') {
    super(key);
  }

  abstract createGame(): void;
  abstract updateGame(time: number, delta: number): void;

  /** Table games (protocol 2.3): a player left; the host's game may play their seat meanwhile. */
  protected onSeatLeave(_seat: number): void {}

  /** Table games (protocol 2.3): a player came back to their seat (their game restarted). */
  protected onSeatJoin(_seat: number): void {}

  /** Set false in subclasses that draw their own HUD. */
  protected useHud = true;
  /** Typing games turn this off so the P key spells a letter instead of pausing (Esc still pauses). */
  protected pauseOnP = true;
  /** Set false to disable scanlines for this game. */
  protected useCrt = true;

  create(): void {
    this.score = 0;
    this.isOver = false;
    this.elapsed = 0;
    this.hud = new Hud(this, t('score'));
    playMusic(this, playTrack(), MUSIC_VOLUME.play);
    this.createGame();
    this.hud.setVisible(this.useHud);
    if (this.useCrt && currentGame().crt !== false) addCrt(this);

    // An online match keeps running on both sides, so it has no pause.
    if (!net.active) {
      const pauseBtn = iconButton(this, this.scale.width - 52, 52, 'icon-pause', () => this.pauseGame(), 72);
      pauseBtn.setScrollFactor(0).setDepth(9600);
    } else {
      net.onPeerLeave(this, (seat) => {
        // A table goes on: the host's game plays the empty seat (onSeatLeave).
        if (net.isTable) {
          this.notice(t('seatLeft', { name: net.seats[seat]?.name ?? '' }));
          this.onSeatLeave(seat);
          return;
        }
        this.notice(t('peerLeft'));
        if (!this.isOver) this.endGame({ win: true, title: t('peerLeft'), delay: 300 });
      });
      net.onPeerJoin(this, (name, seat) => {
        if (net.isTable) {
          this.notice(t('seatBack', { name }));
          this.onSeatJoin(seat);
          return;
        }
        this.notice(t('peerBack'));
      });
      // Protocol 2.7: a table's host left and another player took over.
      net.onHostChange(this, (seat) => {
        if (!net.isTable) return;
        this.notice(net.isHost ? t('hostYou') : t('hostNow', { name: net.seats[seat]?.name ?? '' }));
      });
      // The host restarting or leaving while this side is still playing (guests only; once the
      // round is over the result screen handles it). Checked when the message arrives: at a table
      // the host may change during the round.
      net.onScene(this, '__start', (d: { seed?: number; starter?: number } | undefined) => {
        if (this.isOver || net.isHost) return;
        net.applyStart(d);
        this.scene.restart();
      });
      net.onScene(this, '__menu', () => {
        if (!this.isOver && !net.isHost) this.scene.start('Menu');
      });
    }

    const kb = this.input.keyboard;
    // Esc / P close an open overlay (quick chat, player card) instead of pausing
    kb?.on('keydown-ESC', () => {
      if (!isModalOpen(this)) this.pauseGame();
    });
    kb?.on('keydown-P', () => {
      if (this.pauseOnP && !isModalOpen(this)) this.pauseGame();
    });
    const onHidden = () => {
      if (document.hidden) this.pauseGame();
    };
    document.addEventListener('visibilitychange', onHidden);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => document.removeEventListener('visibilitychange', onHidden));

    sdk.gameplayStart();
    sdk.emit('start');
  }

  update(time: number, delta: number): void {
    if (this.isOver) return;
    const d = Math.min(delta, 50);   // clamp long frames (tab switch, GC)
    this.elapsed += d / 1000;
    this.updateGame(time, d);
  }

  addScore(n: number, x?: number, y?: number): void {
    if (this.isOver) return;
    this.score = Math.max(0, this.score + n);
    this.hud.setScore(this.score);
    if (x !== undefined && y !== undefined && n !== 0) popup(this, x, y, (n > 0 ? '+' : '') + n);
  }

  setScore(n: number): void {
    this.score = n;
    this.hud.setScore(n);
  }

  pauseGame(): void {
    if (this.isOver || !this.scene.isActive() || net.active) return;
    this.scene.pause();
    this.scene.launch('Pause');
    sdk.emit('pause');
  }

  /** Short message across the top of the screen (online events such as the opponent leaving). */
  notice(message: string): void {
    const text = this.add.text(this.scale.width / 2, 140, message, {
      fontFamily: '"Pixelify Sans", sans-serif', fontSize: '34px', color: '#ffd23f', stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(9700);
    this.tweens.add({ targets: text, alpha: 0, delay: 2200, duration: 500, onComplete: () => text.destroy() });
  }

  sfx(key: string, config?: SfxConfig): void {
    playSfx(this, key, config);
  }

  /** Like sfx(), panned to where it happens on screen (world x). */
  sfxAt(key: string, x: number, config?: SfxConfig): void {
    playSfx(this, key, { ...config, x });
  }

  /**
   * Rewarded continue (src/core/ads.ts): the result screen calls this once the platform confirmed
   * the ad. The round picks up where it ended, in the same score session: the core clears
   * `isOver`, turns physics back on and brings the music back, the game's `ads.continue` puts
   * the player back into the run, then the scene resumes.
   */
  continueRun(): void {
    const revive = currentGame().ads?.continue;
    if (!revive || !this.isOver || net.active) return;
    this.isOver = false;
    this.physics?.world?.resume();
    revive(this);
    restoreMusic();
    this.scene.resume();
    const { width, height } = this.scale;
    const banner = txt(this, width / 2, height * 0.3, t('adContinued'), { title: true, size: 48, color: '#5dff7a', strokeThickness: 10 })
      .setScrollFactor(0).setDepth(9700).setScale(0.2);
    this.tweens.add({ targets: banner, scale: 1, duration: 380, ease: 'Back.easeOut' });
    this.tweens.add({ targets: banner, alpha: 0, y: banner.y - 40, delay: 1400, duration: 450, onComplete: () => banner.destroy() });
    const cam = this.cameras.main;
    burst(this, cam.scrollX + width / 2, cam.scrollY + height * 0.3, [0x5dff7a, 0xffd23f, 0xffffff], 36, 420);
    sdk.emit('continue', { score: this.score });
  }

  /** Ends the round and shows the result overlay (score saving is handled there). */
  endGame(o: EndOptions = {}): void {
    if (this.isOver) return;
    this.isOver = true;
    if (net.active) net.recordResult(o.draw || o.title === t('draw') ? 'draw' : o.win ? 'win' : 'lose');
    this.physics?.world?.pause();
    this.time.delayedCall(o.delay ?? 600, () => {
      this.scene.pause();
      this.scene.launch('GameOver', { score: this.score, win: !!o.win, banked: !o.win && !!o.banked, title: o.title, board: o.board });
    });
  }
}
