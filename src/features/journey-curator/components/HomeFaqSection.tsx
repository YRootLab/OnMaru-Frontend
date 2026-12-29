import styles from './HomeFaqSection.module.css';

export interface HomeFaqItem {
  question: string;
  answer: string;
}

interface HomeFaqSectionProps {
  title: string;
  summary: string;
  items: HomeFaqItem[];
}

export default function HomeFaqSection({ title, summary, items }: HomeFaqSectionProps) {
  return (
    <section aria-labelledby="onmaru-faq-title" className={styles.section}>
      <div className={styles.layout}>
        <div className={styles.header}>
          <h2 id="onmaru-faq-title" className={styles.title}>
            {title}
          </h2>
          <p className={styles.summary}>{summary}</p>
        </div>
        <div className={styles.list}>
          {items.map(({ question, answer }) => (
            <details key={question} className={styles.item}>
              <summary className={styles.question}>
                <span>{question}</span>
                <span className={styles.indicator} aria-hidden="true" />
              </summary>
              <p className={styles.answer}>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
