using System.IO;
using UnityEditor;
using UnityEngine;

namespace Ayvago.Editor
{
    /// <summary>
    /// Ayvago → Import Game Logos: copies the studio's themed logos
    /// (&lt;studio&gt;/public/games/&lt;slug&gt;/ayvago/logo-en.png and logo-tr.png, drawn from
    /// games/&lt;slug&gt;/logo.ts) into Assets/Ayvago/Resources/AyvagoLogo/ and imports them as sprites:
    /// uncompressed, no mipmaps, alpha as transparency. <see cref="AyvagoGameLogo"/> loads them from
    /// there and shows the one for the player's language. The build (<see cref="AyvagoBuildWindow"/>)
    /// runs this first, so every build carries the studio's current logos.
    /// </summary>
    public static class AyvagoLogoImporter
    {
        public const string TargetFolder = "Assets/Ayvago/Resources/AyvagoLogo";
        static readonly string[] Langs = { "en", "tr" };

        [MenuItem("Ayvago/Import Game Logos", false, 21)]
        public static void ImportFromMenu()
        {
            var studio = AyvagoBuildWindow.StudioPath;
            var slug = AyvagoBuildWindow.LoadSlug();
            if (string.IsNullOrEmpty(studio) || string.IsNullOrEmpty(slug))
            {
                EditorUtility.DisplayDialog("Ayvago", "Set the studio checkout and the game slug in Ayvago → Build WebGL… first.", "OK");
                return;
            }
            string result = Import(studio, slug);
            EditorUtility.DisplayDialog("Ayvago", result, "OK");
        }

        /// <summary>
        /// Copies logo-en.png and logo-tr.png from the studio when they differ from the project's copies
        /// and (re)imports them. Returns a one-line report; a missing file is reported, not an error.
        /// </summary>
        public static string Import(string studioPath, string slug)
        {
            var source = Path.Combine(studioPath, "public", "games", slug, "ayvago");
            Directory.CreateDirectory(TargetFolder);
            int copied = 0;
            string missing = "";
            foreach (var lang in Langs)
            {
                var from = Path.Combine(source, "logo-" + lang + ".png");
                var to = TargetFolder + "/logo-" + lang + ".png";
                if (!File.Exists(from)) { missing += " logo-" + lang + ".png"; continue; }
                if (!File.Exists(to) || !SameBytes(from, to))
                {
                    File.Copy(from, to, true);
                    copied++;
                }
            }
            // new folders and files first, then the import settings
            if (copied > 0) AssetDatabase.Refresh();
            foreach (var lang in Langs)
            {
                var to = TargetFolder + "/logo-" + lang + ".png";
                if (File.Exists(to)) Configure(to);
            }
            string msg = missing.Length > 0
                ? "Not in the studio yet:" + missing + " (run node scripts/gen-store-assets.mjs --dev --logo-only " + slug + " there)."
                : "Game logos in " + TargetFolder + " (" + (copied > 0 ? copied + " updated" : "up to date") + ").";
            Debug.Log("[ayvago] " + msg);
            return msg;
        }

        /// <summary>Sprite, uncompressed, no mipmaps (the logo is drawn at UI size and must stay crisp).</summary>
        public static void Configure(string assetPath)
        {
            var imp = AssetImporter.GetAtPath(assetPath) as TextureImporter;
            if (imp == null) return;
            bool dirty = imp.textureType != TextureImporterType.Sprite || imp.spriteImportMode != SpriteImportMode.Single ||
                         imp.mipmapEnabled || imp.textureCompression != TextureImporterCompression.Uncompressed || !imp.alphaIsTransparency;
            var web = imp.GetPlatformTextureSettings("WebGL");
            dirty |= web.overridden;
            if (!dirty) return;
            imp.textureType = TextureImporterType.Sprite;
            imp.spriteImportMode = SpriteImportMode.Single;
            imp.mipmapEnabled = false;
            imp.alphaIsTransparency = true;
            imp.textureCompression = TextureImporterCompression.Uncompressed;
            imp.maxTextureSize = 1024;
            web.overridden = false;
            imp.SetPlatformTextureSettings(web);
            imp.SaveAndReimport();
        }

        static bool SameBytes(string a, string b)
        {
            var fa = new FileInfo(a);
            var fb = new FileInfo(b);
            if (fa.Length != fb.Length) return false;
            return System.Linq.Enumerable.SequenceEqual(File.ReadAllBytes(a), File.ReadAllBytes(b));
        }
    }
}
