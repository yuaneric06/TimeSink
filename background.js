// browser.tabs.query({ active: true, currentWindow: true })
//     .then(tabs => {
//         if (!tabs[0]?.url) return
//         console.log("User is on:", tabs[0].url)
//     })

let currentDomain = null;
let startTime = null;

const init = async () => {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]?.url) switchTo(tabs[0].url);
}

const addTime = async (domain, ms) => {
    if (!domain || ms <= 0) return;

    const data = await browser.storage.local.get(domain);
    const prev = data[domain] || 0;

    await browser.storage.local.set({
        [domain]: prev + ms
    });
}

const getDomain = (url) => {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return null;
    }
}

const switchTo = (url) => {
    const now = Date.now();

    if (currentDomain && startTime) {
        const elapsed = now - startTime;
        console.log(`time spent at ${currentDomain} is ${elapsed} ms`);
        addTime(currentDomain, elapsed);
    }

    if (!url) {
        currentDomain = null;
        startTime = null;
        return;
    }

    const temp = async () => {

        console.log(await browser.storage.local.getKeys())
    }
    temp();

    const domain = getDomain(url);
    if (!domain) return;
    currentDomain = domain;
    startTime = now;
}

browser.tabs.onActivated.addListener(async ({ tabId }) => {
    console.log("switched tabs");
    const tab = await browser.tabs.get(tabId)
    if (tab.url) {
        switchTo(tab.url);
    }
});

browser.windows.onFocusChanged.addListener(async (windowId) => {
    if (windowId === browser.windows.WINDOW_ID_NONE) {
        // Browser lost focus
        switchTo(null);
        return;
    }

    const tabs = await browser.tabs.query({ active: true, windowId })
    if (tabs[0]?.url) switchTo(tabs[0].url)
})

async function maybeDailyReset() {
    const {
        dailyResetEnabled,
        lastResetDate
    } = await browser.storage.local.get([
        "dailyResetEnabled",
        "lastResetDate"
    ]);

    if (!dailyResetEnabled) return;

    const today = new Date().toDateString();

    if (lastResetDate !== today) {
        await browser.storage.local.clear();
        await browser.storage.local.set({ lastResetDate: today });
    }
}

browser.runtime.onStartup.addListener(maybeDailyReset);
browser.runtime.onInstalled.addListener(maybeDailyReset);