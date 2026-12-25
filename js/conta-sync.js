// Sincroniza favoritos com a conta (Firebase) quando logado.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
const app=initializeApp(window.FIREBASE_CONFIG), auth=getAuth(app), db=getFirestore(app);
let uid=null;
onAuthStateChanged(auth,async user=>{
  uid=user?user.uid:null;
  if(!uid)return;
  try{
    const snap=await getDoc(doc(db,'usuarios',uid));
    const salvos=(snap.exists()&&snap.data().favoritos)||[];
    salvos.forEach(f=>{const i=P.findIndex(p=>p.link===f.link);if(i>=0)favSet.add(i)});
    favs=[...favSet];store.set('favs',JSON.stringify(favs));render();window.syncFavs();
  }catch(e){}
});
window.syncFavs=async function(){
  if(!uid)return;
  const favoritos=[...favSet].map(i=>P[i]).filter(Boolean).map(p=>({title:p.title,price:p.price,link:p.link,img:p.img||'',store:p.store}));
  try{await setDoc(doc(db,'usuarios',uid),{favoritos,email:auth.currentUser.email},{merge:true})}catch(e){}
};
