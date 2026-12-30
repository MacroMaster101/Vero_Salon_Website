import { redirect } from 'next/navigation';

// Old address of the staff member's public card.
export default function StaffAccountPage() {
  redirect('/staff/card');
}
