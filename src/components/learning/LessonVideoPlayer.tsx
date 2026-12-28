"use client";

import { useMemo } from "react";
import styles from "./LessonVideoPlayer.module.css";
import { parseLessonVideoSource } from "@/lib/lesson-video";

type LessonVideoPlayerProps = {
  source: string | null;
  title: string;
};

export function LessonVideoPlayer({ source, title }: LessonVideoPlayerProps) {
  const video = useMemo(() => parseLessonVideoSource(source), [source]);
  const safeTitle = title.trim() || "Course lesson";

  if (video.kind === "invalid" || !video.src) {
    return (
      <section className={styles.section} aria-labelledby="lesson-video-heading">
        <div className={styles.header}>
          <span className={styles.eyebrow}>VIDEO LESSON</span>
          <h2 id="lesson-video-heading">Video unavailable</h2>
          <p>The video address is missing or is not a supported secure URL.</p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-labelledby="lesson-video-heading">
      <div className={styles.header}>
        <span className={styles.eyebrow}>VIDEO LESSON</span>
        <h2 id="lesson-video-heading">Watch the lesson video</h2>
        <p>Use the video alongside the written lesson material.</p>
      </div>

      {video.kind === "youtube" || video.kind === "vimeo" ? (
        <div className={styles.playerFrame}>
          <iframe
            src={video.src}
            title={`Video lesson: ${safeTitle}`}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : video.kind === "file" ? (
        <div className={styles.playerFrame}>
          <video
            className={styles.nativeVideo}
            controls
            playsInline
            preload="metadata"
            aria-label={`Video lesson: ${safeTitle}`}
          >
            <source src={video.src} />
            Your browser does not support HTML video. Use the link below to open the video.
          </video>
        </div>
      ) : (
        <div className={styles.externalFallback}>
          <p>This video is hosted by an external provider and cannot be embedded here.</p>
          <a href={video.src} target="_blank" rel="noopener noreferrer">
            Open video in a new tab <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}

      <p className={styles.playerNote}>
        Playback controls are provided by the video host. Captions are available
        when the host or uploaded video supplies them.
      </p>
    </section>
  );
}
