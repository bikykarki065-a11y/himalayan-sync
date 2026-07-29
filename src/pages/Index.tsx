import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PopularTreks from "@/components/PopularTreks";
import WhyChooseUs from "@/components/WhyChooseUs";
import JourneyToHimalayanLands from "@/components/JourneyToHimalayanLands";
import ActivitiesCarousel from "@/components/ActivitiesCarousel";
import ReviewsPlatforms from "@/components/ReviewsPlatforms";
import VideoReviews from "@/components/VideoReviews";


import TalkToExpert from "@/components/TalkToExpert";
import FAQSection from "@/components/FAQSection";
import LatestBlogs from "@/components/LatestBlogs";
import CTASection from "@/components/CTASection";
import CommunityImpact from "@/components/CommunityImpact";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <div id="popular-treks">
        <PopularTreks />
      </div>
      <div id="why-choose-us">
        <WhyChooseUs />
      </div>
      <JourneyToHimalayanLands />
      <ActivitiesCarousel />
      <FAQSection />
      <TalkToExpert />
      <div id="blog">
        <LatestBlogs />
      </div>
      <div id="testimonials">
        <ReviewsPlatforms />
      </div>
          <VideoReviews />
      <CommunityImpact />
      <div id="contact">
        <CTASection />
      </div>
      <Newsletter />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
