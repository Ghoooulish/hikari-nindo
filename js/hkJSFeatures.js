/* ========================================
   HIKARI — AUTOMATIC RYO LEDGER
   ======================================== */

function updateHikariLedger() {
    document.querySelectorAll(".hikari-statsWrap").forEach(template => {

        const ledger = template.querySelector(".hs-ledger");

        if (!ledger) return;

        let earned = 0;
        let spent = 0;

        ledger.querySelectorAll("[data-amount]").forEach(entry => {

            const amount = Number(entry.dataset.amount);

            if (!Number.isFinite(amount)) return;

            if (amount > 0) {
                earned += amount;
            } else {
                spent += Math.abs(amount);
            }

            const display = entry.querySelector(".hs-ledger-amount");

            if (display) {
                display.textContent =
                    (amount >= 0 ? "+" : "−") +
                    Math.abs(amount).toLocaleString("en-GB");

                display.classList.toggle("hs-income", amount > 0);
                display.classList.toggle("hs-expense", amount < 0);
            }

        });

        const totals = {
            ".hs-balance": earned - spent,
            ".hs-earned": earned,
            ".hs-spent": spent
        };

        Object.entries(totals).forEach(([selector, amount]) => {

            const element = template.querySelector(selector);

            if (element) {
                element.textContent =
                    "両" + amount.toLocaleString("en-GB");
            }

        });

    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", updateHikariLedger);
} else {
    updateHikariLedger();
}

(function () {

    /* ==================================
       01. PROMOTION REQUIREMENTS
    ================================== */

    const requirements = {
        C: [
            { rank: "D", required: 10 },
            { rank: "C", required: 5 },
            { rank: "B", required: 3 }
        ],

        B: [
            { rank: "C", required: 10 },
            { rank: "B", required: 5 },
            { rank: "A", required: 5 }
        ],

        A: [
            { rank: "B", required: 3 },
            { rank: "B", required: 2, type: "combat" },
            { rank: "A", required: 3 },
            { rank: "S", required: 1 }
        ],

        S: [
            { rank: "S", required: 1, type: "solo" }
        ],

        extra: [
            { rank: "E" },
            { rank: "D" },
            { rank: "C" },
            { rank: "B" },
            { rank: "A" },
            { rank: "S" }
        ]
    };

    /* ==================================
       02. MISSION RECORDS

       Add all of your missions here.

       section: C, B, A, S, extra
       rank: E, D, C, B, A, S
       status: completed, ongoing
       type: normal, combat, solo
    ================================== */

    const missions = [

        {
            title: "Tsuchinoko Real?",
            url: "https://nindo.jcink.net/index.php?showtopic=15370",
            section: "C",
            rank: "D",
            status: "completed",
            type: "normal"
        },

         {
            title: "Monster Hunter One Star",
            url: "https://nindo.jcink.net/index.php?showtopic=15370",
            section: "C",
            rank: "D",
            status: "completed",
            type: "normal"
        },

        {
            title: "Send Them To The Fields",
            url: "https://nindo.jcink.net/index.php?showtopic=15370",
            section: "C",
            rank: "D",
            status: "completed",
            type: "normal"
        },

        // {
        //     title: "Example Combat Mission",
        //     url: "YOUR_THREAD_URL",
        //     section: "A",
        //     rank: "B",
        //     status: "ongoing",
        //     type: "combat"
        // },

        // {
        //     title: "Example Extra Mission",
        //     url: "YOUR_THREAD_URL",
        //     section: "extra",
        //     rank: "E",
        //     status: "ongoing",
        //     type: "normal"
        // }

    ];

    /* ==================================
       03. PROMOTION DESCRIPTIONS
    ================================== */

    const descriptions = {
        C: "10 D-rank missions, 5 C-rank missions, " +
           "3 B-rank missions.",

        B: "10 C-rank missions, 5 B-rank missions, " +
           "5 A-rank missions.",

        A: "5 B-rank missions (2 must be combat), " +
           "3 A-rank missions, 1 S-rank mission.",

        S: "1 S-rank solo combat mission.",

        extra: "Additional missions not allocated " +
               "towards rank progression."
    };

    /* ==================================
       04. UTILITY FUNCTIONS
    ================================== */

    function create(tag, className, text) {
        const el = document.createElement(tag);

        if (className) el.className = className;
        if (text !== undefined) el.textContent = text;

        return el;
    }

    function isComplete(mission) {
        return mission.status === "completed";
    }

    function matchesType(mission, type) {
        if (type === "combat") {
            return mission.type === "combat" ||
                   mission.type === "solo";
        }

        if (type === "solo") {
            return mission.type === "solo";
        }

        return true;
    }

    function makeProgress(parent, completed, required) {
        const bar = create("div", "hkMissionProgress");
        const fill = create("div", "hkMissionFill");

        const percent = required
            ? Math.min(completed / required * 100, 100)
            : 0;

        fill.style.width = percent + "%";

        bar.appendChild(fill);
        parent.appendChild(bar);
    }

    /* ==================================
       05. CREATE MISSION CARDS
    ================================== */

    function makeMission(mission, index, groupType) {

        const status = mission
            ? mission.status
            : "empty";

        const card = create(
            "div",
            "hkMissionEntry " + status
        );

        if (mission) {
            const link = create("a", "", mission.title);

            link.href = mission.url;
            card.appendChild(link);
        } else {
            card.appendChild(create(
                "span",
                "",
                "Mission " + String(index + 1).padStart(2, "0")
            ));
        }

        /* Mission type tags */

        const type = mission
            ? mission.type
            : groupType;

        if (type === "combat" || type === "solo") {
            const tags = create("div", "hkMissionTags");

            tags.appendChild(create(
                "span",
                "hkMissionTag " + type,
                type === "solo" ? "Solo Combat" : "Combat"
            ));

            card.appendChild(tags);
        }

        /* Mission status */

        const statusLabels = {
            completed: "Completed",
            ongoing: "In Progress",
            empty: "Unassigned"
        };

        card.appendChild(create(
            "small",
            "",
            statusLabels[status] || status
        ));

        return card;
    }

    /* ==================================
       06. GENERATE PROMOTION PANELS
    ================================== */

    document.querySelectorAll(".hkMissionLog").forEach(log => {

        const panels = log.querySelector(".hkMissionPanels");
        const buttons = log.querySelectorAll(".hkMissionNav button");

        panels.innerHTML = "";

        /* Overall completed mission count */

        log.querySelector(".hkMissionTotal").textContent =
            missions.filter(isComplete).length;

        Object.entries(requirements).forEach(([section, groups]) => {

            const extra = section === "extra";

            const panel = create(
                "div",
                "hkMissionRank" + (extra ? " hkMissionExtra" : "")
            );

            panel.dataset.panel = section;

            const records = missions.filter(
                mission => mission.section === section
            );

            const allocations = groups.map(group => ({
                group: group,
                entries: []
            }));

            const assigned = new Set();

            /*
             * Allocate special requirements first.
             * Completed missions take priority.
             * This prevents combat missions being counted twice.
             */

            const sorted = [...allocations].sort(
                (a, b) => Number(!!b.group.type) -
                          Number(!!a.group.type)
            );

            sorted.forEach(allocation => {

                const group = allocation.group;

                const eligible = records.filter(mission =>
                    !assigned.has(mission) &&
                    mission.rank === group.rank &&
                    matchesType(mission, group.type)
                );

                eligible.sort(
                    (a, b) => Number(isComplete(b)) -
                              Number(isComplete(a))
                );

                const selected = extra
                    ? eligible
                    : eligible.slice(0, group.required);

                allocation.entries.push(...selected);

                selected.forEach(mission => {
                    assigned.add(mission);
                });
            });

            /* Calculate promotion progress */

            let totalRequired = 0;
            let totalCompleted = 0;

            allocations.forEach(({ group, entries }) => {

                if (!extra) {
                    totalRequired += group.required;
                }

                totalCompleted += entries.filter(isComplete).length;
            });

            const percent = totalRequired
                ? Math.floor(totalCompleted / totalRequired * 100)
                : 0;

            /* Panel heading */

            const title = create("div", "hkMissionRankTitle");

            title.appendChild(create(
                "span",
                "",
                extra ? "Extra Missions" : section + "-Rank Promotion"
            ));

            if (!extra) {
                title.appendChild(create(
                    "small",
                    "hkRankPercent",
                    percent + "%"
                ));
            }

            panel.appendChild(title);

            panel.appendChild(create(
                "div",
                "hkMissionRequirement",
                descriptions[section]
            ));

            if (!extra) {
                makeProgress(panel, totalCompleted, totalRequired);

                panel.appendChild(create(
                    "div",
                    "hkRankCount",
                    totalCompleted + " of " + totalRequired +
                    " required missions completed"
                ));
            } else {
                panel.appendChild(create(
                    "div",
                    "hkRankCount",
                    totalCompleted + " additional missions completed"
                ));
            }

            /* ==================================
               07. GENERATE MISSION GROUPS
            ================================== */

            allocations.forEach(({ group, entries }, groupIndex) => {

                const completed = entries.filter(isComplete).length;

                const details = create(
                    "details",
                    "hkMissionGroup"
                );

                details.open = false;

                const summary = create("summary");

                summary.appendChild(create(
                    "span",
                    "hkMissionGrade",
                    group.rank
                ));

                const info = create("div", "hkMissionGroupInfo");

                let groupName = group.rank + "-Rank ";

                if (group.type === "combat") {
                    groupName += "Combat ";
                }

                if (group.type === "solo") {
                    groupName += "Solo Combat ";
                }

                groupName += "Missions";

                info.appendChild(create("span", "", groupName));

                if (!extra) {
                    makeProgress(info, completed, group.required);
                }

                summary.appendChild(info);

                summary.appendChild(create(
                    "span",
                    "hkMissionCount",
                    extra
                        ? entries.length + " recorded"
                        : completed + "/" + group.required
                ));

                details.appendChild(summary);

                const grid = create("div", "hkMissionGrid");

                entries.forEach((mission, index) => {
                    grid.appendChild(
                        makeMission(mission, index, group.type)
                    );
                });

                /* Generate remaining required slots */

                if (!extra) {

                    for (
                        let i = entries.length;
                        i < group.required;
                        i++
                    ) {
                        grid.appendChild(
                            makeMission(null, i, group.type)
                        );
                    }

                } else if (!entries.length) {

                    grid.appendChild(create(
                        "div",
                        "hkMissionEmpty",
                        "No additional missions recorded."
                    ));
                }

                details.appendChild(grid);
                panel.appendChild(details);
            });

            /* Show records that exceed requirements */

            const remaining = records.filter(
                mission => !assigned.has(mission)
            );

            if (remaining.length) {

                const overflow = create("details", "hkMissionGroup");

                overflow.appendChild(create(
                    "summary",
                    "",
                    "Unallocated Missions (" + remaining.length + ")"
                ));

                const grid = create("div", "hkMissionGrid");

                remaining.forEach((mission, index) => {
                    grid.appendChild(makeMission(mission, index));
                });

                overflow.appendChild(grid);
                panel.appendChild(overflow);
            }

            panels.appendChild(panel);
        });

        /* ==================================
           08. FUNCTIONAL RANK TABS
        ================================== */

        function showTab(section) {

            buttons.forEach(button => {

                const active = button.dataset.tab === section;

                button.classList.toggle("active", active);
                button.setAttribute("aria-pressed", String(active));
            });

            panels.querySelectorAll(".hkMissionRank").forEach(panel => {
                panel.hidden = panel.dataset.panel !== section;
            });
        }

        buttons.forEach(button => {

            button.addEventListener("click", function () {
                showTab(button.dataset.tab);
            });
        });

        /* Default tab */

        showTab("C");

    });


/* Automatically resize ribbon text */

(() => {
    function initFitRibbons() {
        document.querySelectorAll(".hk-fitRibbon").forEach(ribbon => {
            if (ribbon.dataset.fitReady) return;

            const text = ribbon.querySelector("span");
            if (!text) return;

            ribbon.dataset.fitReady = "true";
            text.title = text.textContent.trim();

            function fitText() {
                let size = 9;
                const minSize = 7;

                ribbon.style.fontSize = size + "px";

                while (
                    text.scrollWidth > text.clientWidth &&
                    size > minSize
                ) {
                    size -= 0.25;
                    ribbon.style.fontSize = size + "px";
                }
            }

            fitText();

            new ResizeObserver(fitText).observe(ribbon);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initFitRibbons);
    } else {
        initFitRibbons();
    }
})();


}());