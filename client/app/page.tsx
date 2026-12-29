import Hero from "@/Components/LandingPage/Hero";
import FeaturedAds from "@/Components/LandingPage/FeaturedAds";
import FeaturedUpdates from "@/Components/LandingPage/FeaturedUpdates";
import FeaturedTrips from "@/Components/LandingPage/FeaturedTrips";
import FeaturedEvents from "@/Components/LandingPage/FeaturedEvents";
import FeaturedInternships from "@/Components/LandingPage/FeaturedInternships";
import FeaturedPromotions from "@/Components/LandingPage/FeaturedPromotions";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedAds />
      <FeaturedUpdates />
      <FeaturedTrips />
      <FeaturedEvents />
      <FeaturedInternships />
      <FeaturedPromotions />
    </>
  );
}
