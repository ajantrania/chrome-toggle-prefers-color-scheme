# Color Scheme Controller

A Chrome extension that allows you to control the CSS `prefers-color-scheme` media feature on a per-domain basis. Force websites to use light mode, dark mode, or follow your system preference with granular control and automatic application.

## Features

- **Per-Domain Control**: Set different color scheme preferences for different websites
- **Automatic Application**: Preferences are automatically applied when visiting saved domains
- **Dynamic Icons**: Extension icon changes to reflect the current mode (Off, System, Dark, Light)
- **Persistent Settings**: All preferences are saved and restored across browser sessions
- **Global Toggle**: Easily enable/disable the extension without losing your preferences
- **Real-time Switching**: Changes apply immediately (on supported websites)

## Installation

1. **Download or Clone** this extension to your local machine
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** by clicking the toggle in the top-right corner
4. **Click "Load unpacked"** and select the `extension` folder
5. **Pin the extension** to your toolbar for easy access

## Usage

### Setting Color Scheme Preferences

1. **Navigate** to any website (e.g., github.com, stackoverflow.com)
2. **Click** the Color Scheme Controller extension icon in your toolbar
3. **Choose** your preferred color scheme for this domain:
   - **System**: Follow browser/system default (no override)
   - **Light**: Force light mode on this domain
   - **Dark**: Force dark mode on this domain
4. **Changes apply immediately** and are saved automatically

### Managing the Extension

- **Extension Toggle**: Use the toggle switch in the popup to enable/disable the entire extension
- **Global Control**: When disabled, all websites revert to their natural behavior
- **Settings Persist**: Your domain preferences are preserved even when the extension is disabled

### Understanding the Icons

The extension icon in your toolbar changes to show the current state:

| Icon | State | Description |
|------|-------|-------------|
| ![System](icons/system-16.png) | **System** | Following browser default (no override active) |
| ![Dark](icons/dark-16.png) | **Dark** | Force dark mode active on current domain |
| ![Light](icons/light-16.png) | **Light** | Force light mode active on current domain |
| ![Off](icons/off-16.png) | **Off** | Extension disabled |

## How It Works

### Technical Implementation

This extension uses Chrome's DevTools Protocol (CDP) to send `Emulation.setEmulatedMedia` commands that override the CSS `prefers-color-scheme` media feature. This is the same mechanism used by Chrome DevTools' "Emulate CSS media feature" option.

### Browser Integration

- **CSS Media Queries**: Affects `@media (prefers-color-scheme: dark/light)` rules
- **JavaScript API**: Updates `window.matchMedia('(prefers-color-scheme: dark)')` responses  
- **Debugger Protocol**: Uses Chrome's debugging interface (shows "DevTools debugging" banner)

### Automatic Behavior

- **Navigation**: Preferences automatically apply when visiting saved domains
- **Tab Switching**: Each tab maintains its appropriate color scheme
- **Cross-Session**: Settings persist across browser restarts
- **Domain Normalization**: `www.example.com` and `example.com` share the same preference

## Supported Websites

This extension works with any website that implements CSS `prefers-color-scheme` media queries, including:

- **GitHub** - Complete dark/light mode switching
- **Stack Overflow** - Full theme support
- **Reddit** - Native dark mode integration  
- **Twitter/X** - Theme switching
- **Discord** - Dark/light themes
- **Many more** - Any site with CSS media query support

### Limitations

- **Immediate Response**: Some websites may require a page refresh to fully apply changes
- **Partial Support**: Sites without `prefers-color-scheme` CSS won't be affected
- **Debugger Banner**: Shows "DevTools debugging this browser" warning (this is normal)
- **Extension Pages**: Cannot affect `chrome://` URLs or other extension pages

## Troubleshooting

### Common Issues

**"DevTools debugging this browser" banner appears**
- This is normal and expected behavior
- The extension uses Chrome's debugging protocol to function
- The banner indicates the extension is working correctly

**Color scheme doesn't change immediately**
- Some websites require a page refresh to fully apply changes
- This is normal behavior, similar to Chrome DevTools
- Try refreshing the page if changes don't appear

**Extension icon shows "Off" state unexpectedly**
- Check that the extension is enabled in the popup
- Verify you're not on a `chrome://` page (unsupported)
- Try refreshing the extension in `chrome://extensions/`

**Settings not persisting**
- Ensure Chrome's sync is enabled for extension settings
- Check that the extension has storage permissions
- Try disabling and re-enabling the extension

### Console Logging

For debugging, check the extension's console logs:

1. **Background Script**: Go to `chrome://extensions/` → Click "service worker" under the extension
2. **Popup Script**: Right-click extension icon → "Inspect popup"
3. **Content Script**: Open browser DevTools (F12) on any website

## Privacy & Permissions

### Required Permissions

- **`debugger`**: Required to send Chrome DevTools Protocol commands
- **`storage`**: Save your domain preferences
- **`activeTab`**: Access current tab's URL to determine domain
- **`tabs`**: Monitor navigation and tab switching

### Data Collection

- **No External Servers**: All data stays local on your machine
- **No Analytics**: No usage tracking or data transmission
- **Domain-Only Storage**: Only stores domain names and color scheme preferences
- **Chrome Sync**: Settings sync with your Chrome account (if enabled)

## Development

### Project Structure

```
extension/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality and UI
├── background.js         # Service worker and CDP integration
├── content.js            # Content script for SPA detection
├── styles.css            # Popup styling
├── icons/                # Extension icons (all states and sizes)
└── README.md            # This file
```

### Building from Source

1. **Clone** the repository
2. **Navigate** to the `extension/` directory  
3. **Load** in Chrome as described in Installation section
4. **Modify** source files as needed
5. **Reload** extension in `chrome://extensions/` to test changes

### Icon Generation

Icons can be regenerated using the included Python script:

```bash
cd extension/icons/
python create_icons.py
```

## Version History

### v1.0.0
- Initial release
- Per-domain color scheme control
- Automatic preference application
- Dynamic icon states
- Persistent settings storage
- Chrome DevTools Protocol integration

## License

This is a personal utility extension. Use at your own discretion.

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Verify your Chrome version supports the required APIs
3. Test with known-working websites (GitHub, Stack Overflow)

---

**Note**: This extension modifies how websites interpret your color scheme preference. The "DevTools debugging this browser" banner is normal and indicates the extension is working correctly.