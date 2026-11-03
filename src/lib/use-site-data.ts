'use client';

import { useEffect, useState } from 'react';
import { RestaurantSettings, SiteContent, HomeCategoryCard } from './types';

export const DEFAULT_LOGO = '/images/kairo-master-emblem.png';
export const DEFAULT_HERO = '/images/hero-clean-no-nav.jpg';
export const DEFAULT_HERO_2 = '/images/hero-day-cherry.jpg';

export const DEFAULT_CATEGORY_CARDS: HomeCategoryCard[] = [
  { id: 'burgers', title: 'Burgers', image: '/images/orig-card-burger.jpg' },
  { id: 'sushi', title: 'Sushi', image: '/images/orig-card-sushi.jpg' },
  { id: 'salads', title: 'Salate', image: '/images/orig-card-salad.jpg' },
  { id: 'drinks', title: 'Drinks', image: '/images/orig-card-drink.jpg' },
  { id: 'desserts', title: 'Desserts', image: '/images/orig-card-dessert.jpg' },
];

/** Loads admin-editable content + settings (never cached, so admin changes show immediately). */
export function useSiteData() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/content', { cache: 'no-store' }).then((r) => r.json()),
      fetch('/api/settings', { cache: 'no-store' }).then((r) => r.json()),
    ])
      .then(([c, s]) => {
        setContent(c.content || null);
        setSettings(s.settings || null);
      })
      .catch((e) => console.error('Site data load failed', e));
  }, []);

  return { content, settings };
}

