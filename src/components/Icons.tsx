import { Database, Fingerprint, KeyRound, FileImage, Fish, ServerCrash, Wifi, PhoneCall, type LucideProps } from 'lucide-react';
import type { DemoId } from '../data/scenario';
const icons = { sql: Database, idor: Fingerprint, brute: KeyRound, upload: FileImage, phishing: Fish, dos: ServerCrash, mitm: Wifi, social: PhoneCall };
export function ScenarioIcon({ id, ...props }: LucideProps & { id: DemoId }) { const Icon = icons[id]; return <Icon {...props} />; }
