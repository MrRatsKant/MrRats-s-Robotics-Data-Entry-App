# FieldData Pro - Specification Document

## 1. Project Overview
- **Project Name**: FieldData Pro
- **Project Type**: Android Data Tracking Application (Expo/React Native)
- **Core Functionality**: Record field session data with timestamps and export to CSV

## 2. Technology Stack & Choices

| Aspect | Choice |
|--------|--------|
| Framework | Expo SDK 52 |
| Language | TypeScript |
| Navigation | Expo Router (Tab-based) |
| Storage | @react-native-async-storage/async-storage |
| File Sharing | expo-sharing, expo-file-system |
| Permissions | expo-file-system (handles scoped storage) |
| UI Components | React Native built-in (no external UI library for simplicity) |
| Architecture | Clean Architecture (UI → Business Logic → Data) |

## 3. Feature List

### Tab 1: New Session
- [ ] Session number auto-increment (persist last session number)
- [ ] Data Collector's Name field (persistent, remembered after first entry)
- [ ] Start Session button - captures current system time
- [ ] End Session button - captures current system time
- [ ] Additional Remarks text area (multi-line)
- [ ] Save Session button - validates and saves to local storage

### Tab 2: History/Export
- [ ] List all saved sessions with session number, date, collector name
- [ ] Delete individual sessions
- [ ] Export All button - generates CSV from all sessions
- [ ] Share Sheet integration - native Android share via expo-sharing

### Data Model
```typescript
interface Session {
  id: string;
  sessionNumber: number;
  collectorName: string;
  startTime: string; // ISO timestamp
  endTime: string; // ISO timestamp
  remarks: string;
  createdAt: string;
}
```

## 4. UI/UX Design Direction

### Visual Style
- **Theme**: Catppuccin Mocha
- **Background**: #1e1e2e (dark)
- **Text Primary**: #cdd6f4
- **Accent/Primary**: #cba6f7 (mauve purple)
- **Surface**: #313244 (card backgrounds)
- **Border**: #45475a

### Layout Approach
- Tab navigation with two tabs at bottom
- Large touch targets (minimum 48dp, buttons 56dp+ height)
- Clean card-based layout for forms
- Clear visual hierarchy with spacing

### Component Styling
- Rounded corners (12px radius)
- Subtle shadows on cards
- Large, prominent action buttons
- Clear input field labels
- Feedback on button press states