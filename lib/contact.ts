import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function submitContactMessage(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  await addDoc(collection(db, "contactMessages"), {
    name: params.name.trim(),
    email: params.email.trim(),
    subject: params.subject.trim(),
    message: params.message.trim(),
    read: false,
    createdAt: serverTimestamp(),
  });
}