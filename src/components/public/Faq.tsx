import { FAQS } from '@/lib/demo/catalogue';
import styles from './Faq.module.css';

export function Faq() {
  return (
    <div className={styles.list}>
      {FAQS.map((f, i) => (
        <details key={f.q} className={styles.item} open={i === 0}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
