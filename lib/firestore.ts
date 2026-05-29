import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";

// Buscar todas as notícias
export async function getNoticias() {
  const querySnapshot = await getDocs(collection(db, "noticias"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

// Buscar todas as informações
export async function getInformacoes() {
  const querySnapshot = await getDocs(collection(db, "informacoes"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}