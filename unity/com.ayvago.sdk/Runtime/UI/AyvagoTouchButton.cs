using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Ayvago
{
    /// <summary>The house set of touch-button symbols (the studio's src/core/touch-icons.ts).</summary>
    public enum AyvagoTouchIcon
    {
        Gas,
        Brake,
        Boost,
        Lights,
        Map,
        Collect,
        Recover,
        Camera,
        Jump,
        Fire,
        Horn,
        Attack,
        Dodge,
        Dash,
        Slide,
        Special,
        Bomb,
        Swap,
        Use,
        Ally,
        Left,
        Right,
        Breathe,
        Stroke,
        Manual,
        Stun,
        Drop,
        Launch,
        Nudge,
    }

    /// <summary>
    /// The touch-button icons and colours every Ayvago game shares, Phaser and Unity alike: a symbol,
    /// never a word (a pedal for GAS, a headlight for LIGHTS), on a solid colour that says what the
    /// button does. The sprites are drawn by the studio (tools/build-touch-icons.mjs) into
    /// <c>Resources/AyvagoTouchIcons/</c>: white on transparent, 128 px.
    /// </summary>
    public static class AyvagoTouchIcons
    {
        /// <summary>A touch button's opacity at rest; it is solid (1) while held.</summary>
        public const float RestAlpha = 0.7f;

        static readonly Dictionary<AyvagoTouchIcon, Sprite> cache = new Dictionary<AyvagoTouchIcon, Sprite>();

        /// <summary>The Resources name of an icon (lower case: "gas", "lights" ...).</summary>
        public static string Name(AyvagoTouchIcon icon)
        {
            return icon.ToString().ToLowerInvariant();
        }

        /// <summary>The icon's sprite (white on transparent), or null when the package's PNG is missing.</summary>
        public static Sprite Sprite(AyvagoTouchIcon icon)
        {
            Sprite s;
            if (cache.TryGetValue(icon, out s) && s != null) return s;
            s = Resources.Load<Sprite>("AyvagoTouchIcons/" + Name(icon));
            if (s == null) Debug.LogWarning("[ayvago] touch icon missing: Resources/AyvagoTouchIcons/" + Name(icon));
            cache[icon] = s;
            return s;
        }

        /// <summary>
        /// The button colour for an icon: green drives, red stops, orange boosts, amber lights, blue
        /// shows the way and moves (jump, left, right), violet picks up and drops, teal resets, slate
        /// for the camera and the horn; crimson hits, cyan dodges, indigo dashes, gold for a special,
        /// lime stuns, orange-red launches, purple nudges.
        /// </summary>
        public static Color Color(AyvagoTouchIcon icon)
        {
            switch (icon)
            {
                case AyvagoTouchIcon.Gas: return AyvagoUI.Hex("#2fae5a");
                case AyvagoTouchIcon.Brake: return AyvagoUI.Hex("#e5483a");
                case AyvagoTouchIcon.Boost: return AyvagoUI.Hex("#ff8a2a");
                case AyvagoTouchIcon.Lights: return AyvagoUI.Hex("#d99a1e");
                case AyvagoTouchIcon.Map: return AyvagoUI.Hex("#2f7fd8");
                case AyvagoTouchIcon.Collect: return AyvagoUI.Hex("#8a5cf0");
                case AyvagoTouchIcon.Recover: return AyvagoUI.Hex("#2f9aa8");
                case AyvagoTouchIcon.Jump: return AyvagoUI.Hex("#2f7fd8");
                case AyvagoTouchIcon.Fire: return AyvagoUI.Hex("#e0462e");
                case AyvagoTouchIcon.Attack: return AyvagoUI.Hex("#d63a4a");
                case AyvagoTouchIcon.Dodge: return AyvagoUI.Hex("#22a8c4");
                case AyvagoTouchIcon.Dash: return AyvagoUI.Hex("#5b6cf0");
                case AyvagoTouchIcon.Slide: return AyvagoUI.Hex("#6a58e0");
                case AyvagoTouchIcon.Special: return AyvagoUI.Hex("#e0a91e");
                case AyvagoTouchIcon.Bomb: return AyvagoUI.Hex("#c8502a");
                case AyvagoTouchIcon.Swap: return AyvagoUI.Hex("#4f8a5a");
                case AyvagoTouchIcon.Use: return AyvagoUI.Hex("#2fae8a");
                case AyvagoTouchIcon.Ally: return AyvagoUI.Hex("#b07a3a");
                case AyvagoTouchIcon.Left: return AyvagoUI.Hex("#2f7fd8");
                case AyvagoTouchIcon.Right: return AyvagoUI.Hex("#2f7fd8");
                case AyvagoTouchIcon.Breathe: return AyvagoUI.Hex("#3fa8e0");
                case AyvagoTouchIcon.Stroke: return AyvagoUI.Hex("#2f62c8");
                case AyvagoTouchIcon.Manual: return AyvagoUI.Hex("#8a5cf0");
                case AyvagoTouchIcon.Stun: return AyvagoUI.Hex("#78b82a");
                case AyvagoTouchIcon.Drop: return AyvagoUI.Hex("#a06cd8");
                case AyvagoTouchIcon.Launch: return AyvagoUI.Hex("#f0602a");
                case AyvagoTouchIcon.Nudge: return AyvagoUI.Hex("#9a4ad8");
                default: return AyvagoUI.Hex("#4a5a78");
            }
        }
    }

    /// <summary>
    /// A touch button in the house style: the icon on a solid disc (or a rounded pedal) in the
    /// icon's colour with a white ring, no label, the whole button 70% opaque at rest and solid,
    /// slightly smaller, while held. Any number can be held at once (gas + steer + boost), and a
    /// thumb that slides from one button onto the next holds the next.
    /// <code>
    /// var gas = AyvagoTouchButton.Create(controls, AyvagoTouchIcon.Gas, new Vector2(140, 200), new Vector2(560, -80));
    /// if (gas.Held) Accelerate();
    /// if (lights.TakePress()) ToggleLights();
    /// </code>
    /// Show touch buttons on touch devices only (<see cref="AyvagoDevice.Touch"/>).
    /// </summary>
    [DisallowMultipleComponent]
    public sealed class AyvagoTouchButton : MonoBehaviour, IPointerDownHandler, IPointerUpHandler, IPointerEnterHandler, IPointerExitHandler
    {
        /// <summary>The symbol it shows.</summary>
        public AyvagoTouchIcon Icon { get; private set; }

        /// <summary>True while at least one finger is on the button.</summary>
        public bool Held { get { return fingers.Count > 0; } }

        /// <summary>A finger landed (or slid) on the button.</summary>
        public event Action Pressed;

        /// <summary>The last finger left the button.</summary>
        public event Action Released;

        readonly HashSet<int> fingers = new HashSet<int>();
        CanvasGroup group;
        Image face;
        Image ring;
        Image glyph;
        bool pressedOnce;
        float restAlpha = AyvagoTouchIcons.RestAlpha;

        /// <summary>
        /// Makes a button under <paramref name="parent"/>: a disc when <paramref name="size"/> is
        /// square, a rounded pedal otherwise, at <paramref name="position"/> (anchored position, design
        /// px). <paramref name="color"/> overrides the icon's colour.
        /// </summary>
        public static AyvagoTouchButton Create(Transform parent, AyvagoTouchIcon icon, Vector2 size, Vector2 position, Color? color = null)
        {
            var rt = AyvagoUI.NewRect("Touch " + AyvagoTouchIcons.Name(icon), parent);
            rt.sizeDelta = size;
            rt.anchoredPosition = position;
            var b = rt.gameObject.AddComponent<AyvagoTouchButton>();
            b.Build(icon, size, color ?? AyvagoTouchIcons.Color(icon));
            return b;
        }

        void Build(AyvagoTouchIcon icon, Vector2 size, Color color)
        {
            Icon = icon;
            group = gameObject.AddComponent<CanvasGroup>();
            float radius = Mathf.Abs(size.x - size.y) < 0.5f ? size.x / 2f : Mathf.Min(26f, Mathf.Min(size.x, size.y) / 2f);
            face = AyvagoUI.RoundedImage("Face", transform, radius, color);
            Stretch(face.rectTransform);
            face.raycastTarget = true;   // the button's touch area
            ring = AyvagoUI.NewImage("Ring", transform, AyvagoSprites.RoundedRing(radius, 5f), new Color(1f, 1f, 1f, 0.9f));
            ring.type = Image.Type.Sliced;
            ring.pixelsPerUnitMultiplier = AyvagoSprites.RoundedRadius / Mathf.Max(0.5f, radius);
            Stretch(ring.rectTransform);
            glyph = AyvagoUI.NewImage("Icon", transform, AyvagoTouchIcons.Sprite(icon), Color.white);
            glyph.preserveAspect = true;
            float s = Mathf.Abs(size.x - size.y) < 0.5f ? size.x * 0.62f : Mathf.Min(size.x, size.y) * 0.72f;
            glyph.rectTransform.sizeDelta = new Vector2(s, s);
            Show(false);
        }

        static void Stretch(RectTransform rt)
        {
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.sizeDelta = Vector2.zero;
            rt.anchoredPosition = Vector2.zero;
        }

        /// <summary>True once per press (a finger landing or sliding on), then false until the next.</summary>
        public bool TakePress()
        {
            bool v = pressedOnce;
            pressedOnce = false;
            return v;
        }

        /// <summary>
        /// Dims an unavailable button (no nitro left ...): 35% at rest instead of 70%. It still
        /// reports presses; the game decides what they do.
        /// </summary>
        public void SetAvailable(bool available)
        {
            restAlpha = available ? AyvagoTouchIcons.RestAlpha : 0.35f;
            Show(Held);
        }

        /// <summary>A different colour (a state: lights on, a mode ...).</summary>
        public void SetColor(Color color)
        {
            if (face != null) face.color = color;
        }

        public void OnPointerDown(PointerEventData e)
        {
            Add(e.pointerId);
        }

        public void OnPointerUp(PointerEventData e)
        {
            Remove(e.pointerId);
        }

        public void OnPointerEnter(PointerEventData e)
        {
            // a finger that slides on from another button (a mouse hovering has nothing pressed)
            if (e.pointerPress != null) Add(e.pointerId);
        }

        public void OnPointerExit(PointerEventData e)
        {
            Remove(e.pointerId);
        }

        void Add(int id)
        {
            bool was = Held;
            if (!fingers.Add(id)) return;
            if (was) return;
            pressedOnce = true;
            Show(true);
            if (Pressed != null) Pressed();
        }

        void Remove(int id)
        {
            if (!fingers.Remove(id) || Held) return;
            Show(false);
            if (Released != null) Released();
        }

        void OnDisable()
        {
            if (fingers.Count == 0) return;
            fingers.Clear();
            Show(false);
            if (Released != null) Released();
        }

        void Show(bool held)
        {
            if (group != null) group.alpha = held ? 1f : restAlpha;
            transform.localScale = held ? new Vector3(0.94f, 0.94f, 1f) : Vector3.one;
        }
    }
}
