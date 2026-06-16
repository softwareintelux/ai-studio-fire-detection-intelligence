import React, { useRef, useEffect } from "react";
import video from "../video/earthtech-ai-video.mp4";

export default function EarthtechVideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const playVideo = () => {
      if (videoRef.current) {
        // Ensure the video is explicitly muted to bypass browser autoplay blocks
        videoRef.current.muted = true;
        videoRef.current.play().catch((err) => {
          console.log("Autoplay check or interaction pending:", err);
        });
      }
    };

    // Attempt immediately on mount
    playVideo();

    // Re-attempt as soon as there is any user engagement on the window
    const engagementEvents = ["click", "touchstart", "keydown", "mousedown"];
    const handleEngagement = () => {
      playVideo();
      engagementEvents.forEach(event => window.removeEventListener(event, handleEngagement));
    };

    engagementEvents.forEach(event => window.addEventListener(event, handleEngagement));

    return () => {
      engagementEvents.forEach(event => window.removeEventListener(event, handleEngagement));
    };
  }, []);

  return (
    <div
      className="w-full bg-[#03060a] border-b border-slate-900/80 relative"
      id="earthtech-pure-video-player"
    >
      <div className="w-full aspect-video sm:aspect-[21/9] max-h-[640px] bg-black relative flex items-center justify-center">
        <video
          autoPlay
          muted
          loop
          playsInline
          controls
          className="w-full h-full object-cover">
          <source src={video} type="video/mp4" />
        </video>
      </div>
    </div>
   
  );
}

