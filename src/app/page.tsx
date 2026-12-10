import ActionBanner from "./components/ActionBanner";
import CountdownBand from "./components/CountdownBand";
import MainNav from "./components/MainNav";
import Details from "./home/Details";
import Hero from "./home/Hero";
import Perks from "./home/Perks";
import Testimonies from "./home/Testimonies";

// Homepage (layout.md → Homepage)
export default function Home() {
  return (
    <>
      <ActionBanner />
      <Hero />
      <CountdownBand />
      <MainNav type="minimal" />
      <Perks />
      <Details />
      <Testimonies />
    </>
  );
}
