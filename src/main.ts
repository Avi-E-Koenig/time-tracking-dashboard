const TIMEFRAMES = ["daily", "weekly", "monthly"] as const;
type Timeframe = (typeof TIMEFRAMES)[number];

interface Hours {
  current: number;
  previous: number;
}

interface Activity {
  title: string;
  timeframes: Record<Timeframe, Hours>;
}

// The README's wording for the previous period of each timeframe
const PREVIOUS_LABELS: Record<Timeframe, string> = {
  daily: "Yesterday",
  weekly: "Last Week",
  monthly: "Last Month",
};

function getElement<T extends Element>(
  selector: string,
  parent: ParentNode = document,
): T {
  const element = parent.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

const dashboard = getElement<HTMLElement>(".dashboard");
const activityList = getElement<HTMLUListElement>(".activities");
const activityTemplate = getElement<HTMLTemplateElement>("#activity-template");
const loadError = getElement<HTMLParagraphElement>(".load-error");
const timeframeStatus = getElement<HTMLParagraphElement>("#timeframe-status");
const timeframeButtons = dashboard.querySelectorAll<HTMLButtonElement>(
  ".timeframes__button",
);

function formatHours(hours: number): string {
  return `${hours}${hours === 1 ? "hr" : "hrs"}`;
}

// "Self Care" -> "self-care": matches the icon file names and the colour classes in the CSS
function toSlug(title: string): string {
  return title.toLowerCase().replaceAll(" ", "-");
}

function isTimeframe(value: string | undefined): value is Timeframe {
  return TIMEFRAMES.some((timeframe) => timeframe === value);
}

// One stats block per timeframe; CSS shows the one matching the dashboard's data-timeframe
function fillStats(
  statsTemplate: HTMLElement,
  activity: Activity,
): HTMLElement[] {
  return TIMEFRAMES.map((timeframe) => {
    const stats = statsTemplate.cloneNode(true) as HTMLElement;
    const { current, previous } = activity.timeframes[timeframe];
    stats.dataset.timeframe = timeframe;
    getElement(".activity__current", stats).textContent = formatHours(current);
    getElement(".activity__previous", stats).textContent =
      `${PREVIOUS_LABELS[timeframe]} - ${formatHours(previous)}`;
    return stats;
  });
}

function createActivityItem(activity: Activity): DocumentFragment {
  const fragment = activityTemplate.content.cloneNode(true) as DocumentFragment;
  getElement<HTMLLIElement>(".activity", fragment).dataset.activity = toSlug(
    activity.title,
  );
  getElement(".activity__title", fragment).textContent = activity.title;
  getElement(".activity__options", fragment).setAttribute(
    "aria-label",
    `${activity.title} options`,
  );

  const statsTemplate = getElement<HTMLElement>(".activity__stats", fragment);
  statsTemplate.replaceWith(...fillStats(statsTemplate, activity));
  return fragment;
}

function renderActivities(activities: Activity[]): void {
  // Built off-page and added in one go, so the list is laid out once
  const items = document.createDocumentFragment();
  for (const activity of activities) {
    items.append(createActivityItem(activity));
  }
  activityList.append(items);
}

async function loadActivities(): Promise<Activity[]> {
  const response = await fetch("data.json");
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return (await response.json()) as Activity[];
}

function selectTimeframe(timeframe: Timeframe): void {
  dashboard.dataset.timeframe = timeframe;
  timeframeStatus.textContent = `Showing ${timeframe} hours, compared with ${PREVIOUS_LABELS[timeframe].toLowerCase()}`;
  for (const button of timeframeButtons) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.timeframe === timeframe),
    );
  }
}

for (const button of timeframeButtons) {
  button.addEventListener("click", (event) => {
    const { timeframe } = (event.currentTarget as HTMLButtonElement).dataset;
    if (isTimeframe(timeframe)) selectTimeframe(timeframe);
  });
}

try {
  renderActivities(await loadActivities());
} catch (error) {
  loadError.hidden = false;
  console.error(error);
}
