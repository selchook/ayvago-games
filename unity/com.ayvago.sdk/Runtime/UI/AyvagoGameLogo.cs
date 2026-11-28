using UnityEngine;
using UnityEngine.UI;

namespace Ayvago
{
    /// <summary>
    /// The game's themed logo in the menu, in the player's language (contract §5.1).
    /// The studio draws the logo from <c>games/&lt;slug&gt;/logo.ts</c> into
    /// <c>public/games/&lt;slug&gt;/ayvago/logo-en.png</c> and <c>logo-tr.png</c>: the English and the
    /// Turkish title, the same art as the cover and the catalog cards. <b>Ayvago → Import Game Logos</b>
    /// copies both into <c>Assets/Ayvago/Resources/AyvagoLogo/</c> as sprites (uncompressed, no
    /// mipmaps). This component shows the one for the current language on its <see cref="Image"/> and
    /// swaps it on <see cref="AyvagoStrings.LocaleChanged"/> (the platform's GHA_LOCALE_CHANGE or the
    /// game's own language toggle), like a Phaser game's menu logo.
    /// <para>
    /// Use <see cref="Create(RectTransform, Vector2, Sprite, Sprite)"/> for a logo box that never moves when
    /// the language changes: each logo is fitted inside <c>maxSize</c> and the box takes the wider width and
    /// the taller height (<see cref="FitSize"/>), so both titles show at their largest.
    /// </para>
    /// </summary>
    [RequireComponent(typeof(Image))]
    [DisallowMultipleComponent]
    public sealed class AyvagoGameLogo : MonoBehaviour
    {
        /// <summary>Resources path of the imported logos (Assets/Ayvago/Resources/AyvagoLogo/logo-en|tr.png).</summary>
        public const string ResourcesPath = "AyvagoLogo/";

        [Tooltip("logo-en.png from the studio. Empty: Resources/AyvagoLogo/logo-en.")]
        public Sprite en;
        [Tooltip("logo-tr.png from the studio. Empty: Resources/AyvagoLogo/logo-tr, then the English logo.")]
        public Sprite tr;

        Image image;

        /// <summary>The logo for the current language (the English one when there is no Turkish one).</summary>
        public Sprite Current => AyvagoStrings.IsTurkish && tr != null ? tr : en;

        /// <summary>The logos the studio delivered, from Resources (null when not imported yet).</summary>
        public static Sprite Load(string lang) => Resources.Load<Sprite>(ResourcesPath + "logo-" + lang);

        /// <summary>The largest size of one logo's shape that fits in <paramref name="maxSize"/> (a 2:1 box without a logo).</summary>
        public static Vector2 Fit(Sprite logo, Vector2 maxSize)
        {
            float aspect = logo != null ? logo.rect.height / logo.rect.width : 0.5f;
            float w = maxSize.x, h = w * aspect;
            if (h > maxSize.y) { h = maxSize.y; w = h / aspect; }
            return new Vector2(w, h);
        }

        /// <summary>
        /// The box for both logos: each fitted in <paramref name="maxSize"/> on its own, then the wider
        /// width and the taller height. A wide English title and a square Turkish one both show at their
        /// largest, and the box (so the menu below it) stays put when the language changes.
        /// </summary>
        public static Vector2 FitSize(Sprite en, Sprite tr, Vector2 maxSize)
        {
            if (tr == null) return Fit(en, maxSize);
            if (en == null) return Fit(tr, maxSize);
            Vector2 a = Fit(en, maxSize), b = Fit(tr, maxSize);
            return new Vector2(Mathf.Max(a.x, b.x), Mathf.Max(a.y, b.y));
        }

        /// <summary>
        /// A logo centred at the top of <paramref name="parent"/> (anchor and pivot top-centre), sized by
        /// <see cref="FitSize"/> (the image keeps its aspect inside that box). Position it with <c>rectTransform.anchoredPosition</c> (y negative from
        /// the top). <paramref name="en"/> / <paramref name="tr"/> default to the imported logos.
        /// </summary>
        public static AyvagoGameLogo Create(RectTransform parent, Vector2 maxSize, Sprite en = null, Sprite tr = null)
        {
            if (en == null) en = Load("en");
            if (tr == null) tr = Load("tr");
            var img = AyvagoUI.NewImage("GameLogo", parent, null, Color.white);
            img.preserveAspect = true;
            var rt = img.rectTransform;
            rt.anchorMin = rt.anchorMax = new Vector2(0.5f, 1f);
            rt.pivot = new Vector2(0.5f, 1f);
            rt.sizeDelta = FitSize(en, tr, maxSize);
            var logo = img.gameObject.AddComponent<AyvagoGameLogo>();
            logo.en = en;
            logo.tr = tr;
            logo.Apply();
            return logo;
        }

        void Awake()
        {
            image = GetComponent<Image>();
            image.preserveAspect = true;
            if (en == null) en = Load("en");
            if (tr == null) tr = Load("tr");
        }

        void OnEnable()
        {
            AyvagoStrings.LocaleChanged += OnLocale;
            Apply();
        }

        void OnDisable() => AyvagoStrings.LocaleChanged -= OnLocale;

        void OnLocale(string _) => Apply();

        /// <summary>Shows the logo for the current language.</summary>
        public void Apply()
        {
            if (image == null) image = GetComponent<Image>();
            image.sprite = Current;
            image.enabled = image.sprite != null;
        }
    }
}
