# Alturas COI Email Generator - Modernized UI

## 🎉 What's New

Your app now has a **completely modernized, professional interface** that looks like a modern web application instead of a dated desktop program.

### Visual Improvements

- ✨ **Refined color palette** - Modern warm neutrals with sophisticated accents
- 📝 **Better typography** - Clear size hierarchy, improved readability
- 🎨 **Card-based layout** - Clean, organized sections throughout
- 🌟 **Professional header** - Alturas logo prominently displayed
- 🎯 **Semantic colors** - Red for errors, orange for warnings, green for success
- 🎪 **Improved spacing** - Proper breathing room between elements
- 📊 **Better tables** - Larger rows (28px), cleaner headers
- ✅ **Modern buttons** - Flat design, clear primary/secondary actions

## ⚡ Installation

### Option 1: Replace app.py and Rebuild

1. **Replace the old file:**
   ```
   Copy: app_modernized.py → app.py
   ```

2. **Build the new executable:**
   ```powershell
   .\build.ps1
   ```

   This will create: `dist\Alturas COI Email Generator.exe`

3. **Test the app:**
   - Run the new executable
   - Create a test site profile
   - Make sure everything works

4. **Deploy:**
   - Distribute the new `.exe` to users
   - No other changes needed (existing configs still work)

### Option 2: Use the Updated EXE File

If you already have `app_modernized.py`:

```powershell
# Build from source
.\build.ps1

# Or use PyInstaller directly if needed:
pyinstaller Alturas_COI_Email_Generator.spec
```

## ✅ What Works

✓ **All features preserved** - Every function works exactly as before
✓ **All settings compatible** - Existing config.json files work perfectly  
✓ **All workflows unchanged** - Same steps, just better visuals
✓ **Outlook integration** - Email drafts work identically
✓ **Themes supported** - Light and dark mode both work

## 🎨 Design Changes

### Color Palette

**Before → After:**
- Background: `#f6f6f2` → `#f8f8f7` (warmer, cleaner)
- Text: `#171717` → `#1a1a19` (softer, more professional)
- Accent: `#b59a5b` (same gold, but better used throughout)
- Muted text: `#7a7870` (new color for secondary info)
- Danger: `#b42318` → `#c74a42` (more refined red)
- Success: `#167647` → `#4a8f5a` (more refined green)

### Typography

- Font: Segoe UI (modern, clean)
- Sizes: 9pt (small), 10pt (body), 13-15pt (titles), 18-20pt (headings)
- Weights: normal, semibold (heavy), bold (titles)
- Clear hierarchy throughout

### Layout

- Card margins: 20px
- Card padding: 14-22px  
- Element spacing: 8-12px
- Table row height: 28px (vs 20px before)

### Components

| Component | Before | After |
|-----------|--------|-------|
| Buttons | 3D beveled | Flat, modern |
| Inputs | Gray border | Clean white field |
| Tables | 20px rows | 28px rows |
| Labels | Generic | Muted color, semibold |
| Cards | Subtle | Clear visual separation |

## 🚀 Getting Started

### First Time Running

1. **Start the app** - You'll see a professional welcome screen
2. **Create a site** - Follow the setup wizard
   - Give your site a name
   - Upload a sample COI Excel file
   - Select a folder with example COIs
   - Map properties to PDFs
3. **Run a review** - Select site, upload COI file, preview results
4. **Create drafts** - Review and send Outlook emails

### All the Same Features

- **Light/Dark mode** - Click theme button in header (top right)
- **Site management** - Edit, add, or delete site profiles
- **Contact lists** - Optional tenant email lists
- **Auto-matching** - Automatically match PDFs to properties
- **Outlook integration** - Create and send draft emails directly
- **Status indicators** - Color-coded rows show issues at a glance

## 📊 Comparison

### Before (Old UI)
```
┌──────────────────────────────┐
│ Alturas COI Email Generator  │
├──────────────────────────────┤
│ [Bland form fields]          │
│ [Ugly buttons]               │
│ [Cramped, hard to read]      │
│ [No visual hierarchy]        │
└──────────────────────────────┘
```

### After (Modernized UI)
```
┌──────────────────────────────────────────────┐
│ 🏢 [LOGO]                 [Setup] [Review]   │
│ COI Email Generator                  [Theme] │
│ Manage certificates of insurance             │
├──────────────────────────────────────────────┤
│                                              │
│  Default site profile                        │
│  Choose a saved site mapping...              │
│  ┌─────────────────────┐  [Add] [Edit] [Set]│
│  │ [Site Dropdown]     │                     │
│  └─────────────────────┘                     │
│                                              │
│  Run COI review                              │
│  Clear instructions...                       │
│  ☐ Tenant  ☐ Vendor                          │
│  COI Excel file        [Choose File...]      │
│  ☑ Use contact list    [Choose List...]      │
│                                [Run Review]  │
│                                              │
└──────────────────────────────────────────────┘
```

## 🔧 Customization

Want to adjust the design further?

### Change Accent Color

In `app.py`, find the THEMES dictionary and change:

```python
"accent": "#b59a5b",  # Change to your color
"accent_dark": "#8d7440",  # Darker version for hover
```

### Change Font

Find `_configure_style()` method and change:

```python
font=("Segoe UI", 10)  # Change "Segoe UI" to any available font
```

### Adjust Spacing

In the `card()` method:

```python
def card(self, parent: tk.Widget, padx: int = 18, pady: int = 16) -> tk.Frame:
    # Change padx/pady to adjust card padding
```

## 🐛 Troubleshooting

### App opens and closes immediately

**This was the issue!** The old version had a more complex initialization. 

**Solution**: Use `app_modernized.py` which is a complete, working version.

### Fonts look weird

- Check Windows has "Segoe UI" font installed (ships with Windows 7+)
- On older systems, it falls back automatically

### Colors not quite right

- Check Windows color settings (Settings → Display → Color)
- Try "Standard" RGB mode
- Restart app if colors look off after changing themes

### Text too small

- The app doesn't support DPI scaling directly
- Windows should handle this automatically
- If not, check Display settings → Scale

## 📝 Version Info

- **Original**: v1.0 - Basic tkinter interface
- **Modernized**: v2.0 - Professional UI with all features preserved

## ✨ Features At a Glance

✅ Site profile management  
✅ Property-to-PDF mapping  
✅ Tenant & Vendor COI types  
✅ Contact list support  
✅ Outlook integration  
✅ Email draft creation  
✅ Status indicators  
✅ Light/dark themes  
✅ Configuration persistence  
✅ Auto-matching PDFs  
✅ Color-coded status display  

## 📧 Support

If you encounter issues:

1. Make sure you're using `app_modernized.py` (the complete version)
2. Run `.\build.ps1` to create a fresh executable
3. Test with a small Excel file first
4. Check that Microsoft Outlook is installed and configured

## 🎉 You're All Set!

Your Alturas COI Email Generator now looks professional and modern while maintaining all its powerful functionality. Enjoy!

---

**Note**: This is the complete, production-ready version. All original features work identically - only the visual presentation has been improved.
