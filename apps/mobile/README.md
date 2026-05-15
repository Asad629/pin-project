# Pinpoint Mobile Client

### Platform Requirements

## Initial Setup

1. **Install dependencies:**

   ```bash
   yarn install
   ```

2. **Environment:**
   Create `.env` file:
   ```
   EXPO_PUBLIC_API_BASE_URL=your_ngrok_tunnel_url_here  # Use ngrok to tunnel your local server
   EXPO_PUBLIC_APP_VARIANT=DEV
   EXPO_PUBLIC_ENV=DEV
   EXPO_PUBLIC_LOG_GROUP=pinpoint_dev
   EXPO_PUBLIC_MAPPEDIN_CLIENT_ID=your_mappedin_client_id_here
   EXPO_PUBLIC_MAPPEDIN_CLIENT_SECRET=your_mappedin_client_secret_here
   EXPO_PUBLIC_MIXPANEL_TOKEN=your_mixpanel_token_here
   EXPO_PUBLIC_MICROSOFT_TENANT_ID=your_microsoft_tenant_id_here
   EXPO_PUBLIC_MICROSOFT_CLIENT_ID=your_microsoft_client_id_here
   EXPO_PUBLIC_MICROSOFT_GRAPH_ENDPOINT=your_microsoft_graph_endpoint_here
   EXPO_PUBLIC_STREAM_API_KEY=your_stream_api_key_here
   ```

## Development

```bash
yarn dev:mobile       # Expo dev client, from the repo root
yarn dev:mobile:clear # Expo dev client with a cleared Metro cache
yarn ios              # iOS simulator, from the repo root
yarn android          # Android emulator, from the repo root
```

## EAS Commands

Run EAS from the mobile app directory:

```bash
cd apps/mobile
eas build -p ios --profile preview
```

From the repo root, use the workspace wrappers:

```bash
yarn eas:mobile:ios:preview
yarn eas:mobile build -p ios --profile preview
```

## Deployment Workflow

### Staging Updates (OTA)

- Push to a `stg-mobile-release-*` branch → Automatic EAS update to preview channel
- Used for testing and QA

### Production Updates (OTA - Preferred)

1. Create or update a `mobile-release-*` branch
2. Push changes to that release branch → EAS update to production channel
3. **Hotfixes:** Merge fixes to release branch for immediate OTA update

### Full App Releases (Avoid When Possible)

- GitHub releases trigger full builds and app store submissions
- Takes several days for users to receive via Intune distribution
- Only use when native changes or critical updates require it

## Branch Strategy

- `main` → Development
- `stg-mobile-release-*` → Preview/staging OTA updates
- `mobile-release-*` → Production OTA updates

**Note:** Prioritize OTA updates over full releases to minimize user update
delays - updates are distributed both via the iOS App Store and internally via
Intune.
