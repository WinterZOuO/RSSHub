import type { DataItem, Route } from '@/types';

import { route as engineeringRoute } from './engineering';
import { route as newsRoute } from './news';
import { route as researchRoute } from './research';

export const route: Route = {
    path: '/all',
    categories: ['programming'],
    example: '/anthropic/all',
    parameters: {},
    features: {
        requireConfig: false,
        requirePuppeteer: false,
        antiCrawler: false,
        supportBT: false,
        supportPodcast: false,
        supportScihub: false,
    },
    name: 'News + Research + Engineering (merged)',
    maintainers: ['WinterZOuO'],
    handler,
    url: 'www.anthropic.com/news',
};

async function handler(ctx) {
    const [news, research, engineering] = await Promise.all([newsRoute.handler(ctx), researchRoute.handler(ctx), engineeringRoute.handler(ctx)]);
    return {
        title: 'Anthropic (News + Research + Engineering)',
        link: 'https://www.anthropic.com/news',
        item: mergeItems(itemsOf(news), itemsOf(research), itemsOf(engineering)),
    };
}

function itemsOf(data: Awaited<ReturnType<typeof newsRoute.handler>>): DataItem[] {
    return data && 'item' in data && data.item ? data.item : [];
}

function mergeItems(...lists: DataItem[][]): DataItem[] {
    const seen = new Set<string>();
    const merged: DataItem[] = [];
    for (const list of lists) {
        for (const item of list) {
            const key = item.link ?? item.title;
            if (key && !seen.has(key)) {
                seen.add(key);
                merged.push(item);
            }
        }
    }
    return merged.sort((a, b) => dateValue(b.pubDate) - dateValue(a.pubDate));
}

function dateValue(pubDate: DataItem['pubDate']): number {
    if (!pubDate) {
        return 0;
    }
    if (typeof pubDate === 'number') {
        return pubDate;
    }
    if (typeof pubDate === 'string') {
        const time = Date.parse(pubDate);
        return Number.isNaN(time) ? 0 : time;
    }
    return pubDate.epochMilliseconds;
}
