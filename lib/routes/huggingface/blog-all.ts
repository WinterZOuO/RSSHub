import type { DataItem, Route } from '@/types';

import { route as blogRoute } from './blog';
import { route as blogZhRoute } from './blog-zh';

export const route: Route = {
    path: '/blog-all',
    categories: ['programming'],
    example: '/huggingface/blog-all',
    parameters: {},
    features: {
        requireConfig: false,
        requirePuppeteer: false,
        antiCrawler: false,
        supportBT: false,
        supportPodcast: false,
        supportScihub: false,
    },
    name: '博客（英文 + 中文合并）',
    maintainers: ['WinterZOuO'],
    handler,
    url: 'huggingface.co/blog',
};

async function handler(ctx) {
    const [en, zh] = await Promise.all([blogRoute.handler(ctx), blogZhRoute.handler(ctx)]);
    return {
        title: 'Hugging Face Blog (EN + 中文)',
        link: 'https://huggingface.co/blog',
        item: mergeItems(itemsOf(en), itemsOf(zh)),
    };
}

function itemsOf(data: Awaited<ReturnType<typeof blogRoute.handler>>): DataItem[] {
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
