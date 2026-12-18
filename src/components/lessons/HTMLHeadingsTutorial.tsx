"use client";

type HTMLHeadingsTutorialProps = {
  onLoadCode: (code: string, lesson: "headings" | "text" | "quotes" | "formatting" | "colors" | "links" | "resources" | "favicon", css?: string, lessonNote?: string, exampleLanguage?: string) => void;
};

// RESTORED - full content must follow
export default function HTMLHeadingsTutorial({ onLoadCode }: HTMLHeadingsTutorialProps) {
  return (
    <section className="html-course-section" aria-labelledby="html-course-heading">
      <h2 id="html-course-heading" className="html-course-heading">HTML + CSS + JavaScript lessons</h2>
      <p className="html-course-intro">Choose a module, then choose a topic to load its snippet into the engine.</p>
      <p className="html-course-intro">Lesson content is being restored. Please re-pull the full Module 2 links lesson from the local working copy.</p>
    </section>
  );
}
