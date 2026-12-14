DLS v5.1.3 iPad login focus hotfix

- Removes the forced scrollIntoView call when opening the login panel.
- Applies the CSS state classes expected by the iPad layout rules.
- Removes both state classes when closing the panel.

This is a targeted UI hotfix, not a confirmed fix for an iPad Safari/Web App crash. If the page still reloads when tapping an input, inspect Safari Web Inspector console and test the same URL in Safari (not only the Home Screen app).

Deploy the included site files to the same hosting location, then fully close and reopen the app or refresh the site so the updated service worker and page assets load.
