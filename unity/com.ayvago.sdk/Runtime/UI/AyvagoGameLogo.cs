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
    /// Use <see cref="Create(RectTransform, Vector2)"/> for a logo box that never moves when the language
    /// changes: it is sized for the taller of the two logos and fitted inside <c>maxSize</c>.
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

        /// <summary>Height / width of the taller of the two logos (0.5 when there is none).</summary>
        public static float Aspect(Sprite en, Sprite tr)
        {
            float a = 0f;
            if (en != null) a = Mathf.Max(a, en.rect.height / en.rect.width);
            if (tr != null) a = Mathf.Max(a, tr.rect.height / tr.rect.width);
            return a > 0f ? a : 0.5f;
        }

        /// <summary>The largest box of the logos' shape that fits in <paramref name="maxSize"/>.</summary>
        public static Vector2 FitSize(Sprite en, Sprite tr, Vector2 maxSize)
        {
            float aspect = Aspect(en, tr);
            float w = maxSize.x, h = w * aspect;
            if (h > maxSize.y) { h = maxSize.y; w = h / aspect; }
            return new Vector2(w, h);
        }

        /// <summary>
        /// A logo centred at the top of <paramref name="parent"/> (anchor and pivot top-centre), sized by
        /// <see cref="FitSize"/>. Position it with <c>rectTransform.anchoredPosition</c> (y negative from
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
