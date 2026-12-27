import { useEffect, useRef } from 'react';
import { StudioHeader } from './StudioHeader';
import { Sidebar } from './Sidebar';
import { ProducerHomeSection } from './ProducerHomeSection';
import styles from './DashboardPage.module.css';


export function DashboardPage() {
  const synthSupportedRef = useRef(
    typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  useEffect(() => {
    return () => {
      if (synthSupportedRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  
  return (
    <div dir="ltr" className={styles.page}>
      <StudioHeader />

      <div className={styles.shell}>
        <Sidebar />
        <ProducerHomeSection />
      </div>
    </div>
  );
}

export default DashboardPage;