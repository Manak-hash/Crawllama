# CrawlLama Frontend

Modern React-based web interface for CrawlLama AI-Powered OSINT Assistant.

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite 8** - Build tool and dev server
- **Tailwind CSS 3.4** - Utility-first CSS
- **Zustand 5** - State management
- **Axios** - HTTP client
- **React Markdown** - Markdown rendering
- **React Syntax Highlighter** - Code highlighting

## Development

### Prerequisites

- Node.js 20+
- npm or yarn
- CrawlLama backend running on port 8000

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Access at: http://localhost:5173

The dev server proxies API requests to the backend at `http://localhost:8000`.

### Build for Production

```bash
npm run build
```

Output: `dist/` directory

### Preview Production Build

```bash
npm run preview
```

### Type Checking

```bash
npx tsc --noEmit
```

### Linting

```bash
npm run lint
```

## Project Structure

```
frontend/
├── src/
│   ├── components/      # React components
│   │   ├── chat/       # Chat interface components
│   │   ├── panels/     # Settings, Memory, Health panels
│   │   ├── layout/     # Layout components (Header, Sidebar)
│   │   └── auth/       # Authentication components
│   ├── contexts/       # React contexts (Theme, Auth, Health)
│   ├── hooks/          # Custom React hooks
│   ├── services/       # API client services
│   ├── store/          # Zustand stores
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   ├── App.tsx         # Root component
│   └── main.tsx        # Entry point
├── public/             # Static assets
├── index.css           # Global styles
├── App.css             # App-specific styles
├── tailwind.config.js  # Tailwind configuration
├── tsconfig.json       # TypeScript configuration
├── vite.config.ts      # Vite configuration
└── package.json        # Dependencies

```

## Features

### Chat Interface
- Real-time chat with AI assistant
- Message history with conversation support
- Markdown rendering with syntax highlighting
- OSINT operator suggestions
- Copy to clipboard functionality

### Memory Panel
- View stored OSINT data (emails, phones, IPs, domains, etc.)
- Add/delete memory entries
- Export memory to JSON/CSV
- Search and filter functionality

### Settings Panel
- View live configuration
- Edit LLM, Search, RAG settings
- Reset to defaults
- Visual diff indicator

### Health Dashboard
- Real-time system metrics (CPU, RAM, Disk)
- GPU monitoring (if available)
- Memory store statistics
- Component status indicators
- Historical sparklines

### Authentication
- API key authentication
- Secure token storage (localStorage)
- Automatic validation
- Session management

### Theme
- Light/Dark/System theme modes
- Persistent theme preference
- Smooth transitions

## Configuration

### API Proxy

The Vite dev server proxies API requests to the backend:

```typescript
// vite.config.ts
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
}
```

### Environment Variables

Create a `.env` file in the frontend root:

```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=CrawlLama
VITE_APP_VERSION=1.4.9
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Accessibility

The application follows WCAG 2.1 AA guidelines:
- Keyboard navigation
- Screen reader support
- ARIA labels and roles
- High contrast mode (dark theme)
- Focus management

## Performance

- Code splitting via dynamic imports
- Lazy loading for routes
- Optimized bundle size (~364 KB gzipped)
- Tree shaking for unused code

## Security

- API key stored in localStorage (consider httpOnly cookies for production)
- CSRF protection
- CORS configured for backend
- Input sanitization
- XSS prevention

## Docker Deployment

The frontend is automatically built during Docker containerization. See the main project's Docker deployment guide.

## Troubleshooting

### Port 5173 Already in Use

Change the port in `vite.config.ts`:

```typescript
server: {
  port: 3000,  // Use different port
}
```

### API Requests Failing

Ensure the backend is running on port 8000:

```bash
curl http://localhost:8000/health
```

### Build Errors

Clear node_modules and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

## Contributing

When adding new components:

1. Follow existing component structure
2. Use TypeScript for all new code
3. Ensure responsive design (mobile-first)
4. Add accessibility attributes
5. Test with keyboard navigation
6. Check contrast ratios

## License

See main project LICENSE file.
