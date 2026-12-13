# Screen Spec: in-app-notifications

## Goal
Within 10 seconds a signed-in user tracks or changes a job-application stage and sees a live Topbar bell update (unread badge + inbox item) without refresh — via Nest WebSocket (socket.io), not email.

## Scope v1
- Persist `in_app_notifications` rows
- REST list / unread-count / mark-read / read-all
- Gateway namespace `/notifications`, JWT in `handshake.auth.token`, room `user:{userId}`, event `notification`
- Emit only from job-application **create** and **stage change**
- Topbar Bell + DropdownMenu; click → mark read + navigate `href` (`/dashboard/jobs`)

## Out of scope
Email `NotificationsService` bridge, browser push, Microsoft SignalR, CV/tailor/export/prep → bell.

## FE tree
```
app/dashboard/notifications/page.tsx
components/notifications/
├── NotificationBell.tsx      ← Topbar preview + View all
├── NotificationsPage.tsx     ← manage: tabs All|Unread|Read
└── notifications-derive.ts
hooks/useNotificationSocket.ts
lib/in-app-notifications.ts
```

**Manage page:** `/dashboard/notifications?tab=all|unread|read` — mark read / mark unread / mark all / Open href.

## Copy (`shell.notifications.*`)
- aria: Notifications
- empty: No notifications yet
- markAll: Mark all read
- types.application_tracked / application_stage_changed (optional i18n overlay)

## DoD
- [ ] Track/stage → DB row + live bell
- [ ] Unread badge; mark one / mark all
- [ ] Socket JWT required; reconnect safe
- [ ] i18n en+vi; tsc+eslint; deps in DECISIONS
