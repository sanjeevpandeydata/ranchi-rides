import { redirect } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import BikeForm from "@/components/BikeForm";
export default async function NewBike() {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  return (<div><h1 className="text-2xl font-extrabold tracking-tight">Add a bike</h1><div className="mt-6"><BikeForm /></div></div>);
}
