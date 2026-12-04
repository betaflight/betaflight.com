import React from 'react';
import Layout from '@theme/Layout';
import type { BlogProps } from '@site/src/types';
import Hero from './sections/Hero';
import Stats from './sections/Stats';
import FlightTypes from './sections/FlightTypes';
import Toolkit from './sections/Toolkit';
import AppShowcase from './sections/AppShowcase';
import Performance from './sections/Performance';
import Hardware from './sections/Hardware';
import Release from './sections/Release';
import Community from './sections/Community';
import Together from './sections/Together';
import FinalCta from './sections/FinalCta';

export default function Home({ recentPosts }: BlogProps) {
  return (
    <Layout title="Flight without limits" description="Betaflight is free, open-source flight control software. Configure, tune and analyse your aircraft with the Betaflight App.">
      <main className="bf-dark bf-home">
        <Hero />
        <Stats />
        <FlightTypes />
        <Toolkit />
        <AppShowcase />
        <Performance />
        <Hardware />
        <Release />
        <Community recentPosts={recentPosts} />
        <Together />
        <FinalCta />
      </main>
    </Layout>
  );
}
