const formatTime = (ms) => {
    let seconds = Math.floor(ms / 1000);
    let minutes = Math.floor(seconds / 60);
    seconds %= 60;
    let hours = Math.floor(minutes / 60);
    minutes %= 60;
    let res = "";
    if (hours) res += `${hours} hr` + (hours > 1 ? 's ' : ' ');
    if (minutes) res += `${minutes} min` + (minutes > 1 ? 's ' : ' ');
    res += `${seconds} sec` + (seconds > 1 ? 's ' : ' ');
    return res;
}

const getDomain = (url) => {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return null;
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    // const { dailyResetEnabled } = await browser.storage.local.get("dailyResetEnabled");
    // document.getElementById("daily-reset").checked = !!dailyResetEnabled;

    const currentWebsite = document.getElementById("current-website");

    const tabs = await browser.tabs.query({ active: true, currentWindow: true })
    const activeTab = getDomain(tabs[0]?.url);
    const activeTabData = await browser.storage.local.get(activeTab);
    const timeSpentOnActiveTab = formatTime(activeTabData[activeTab] || 0);
    const activeTabDisplayString = `${activeTab} - ${timeSpentOnActiveTab}`;

    currentWebsite.textContent = activeTab ? activeTabDisplayString : "unknown";

    const list = document.getElementById("site-list");

    const data = await browser.storage.local.get(null);
    console.log("data: ", data);

    const entries = Object.entries(data)
        .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
        list.innerHTML = "<li>No data yet</li>";
        return;
    }

    for (const [domain, ms] of entries) {
        if (domain === activeTab) continue;
        const li = document.createElement("li");
        li.textContent = `${domain} — ${formatTime(ms)}`;
        list.appendChild(li);
    }
});

document.getElementById("reset-button").addEventListener("click", async () => {
    await browser.storage.local.clear();

    location.reload();
});

// document.getElementById("daily-reset").addEventListener("change", async function () {
//     await browser.storage.local.set({
//         dailyResetEnabled: this.checked
//     });
// });