export const sections = [
  {id:'home',en:'Overview',hi:'अवलोकन'},
  {id:'rankings',en:'Firm Rankings',hi:'फर्म रैंकिंग'},
  {id:'compare',en:'Compare Firms',hi:'फर्म तुलना'},
  {id:'explorer',en:'Account Explorer',hi:'खाता खोजें'},
  {id:'hidden-rules',en:'Hidden Rules',hi:'छिपे नियम'},
  {id:'calculator',en:'Payout Calculator',hi:'भुगतान कैलकुलेटर'},
  {id:'simulator',en:'Trading Simulator',hi:'ट्रेडिंग सिम्युलेटर'},
  {id:'offers',en:'Offers & Discounts',hi:'ऑफ़र और छूट'},
  {id:'reviews',en:'Reviews',hi:'समीक्षाएँ'},
  {id:'learn',en:'Learn',hi:'सीखें'},
  {id:'login',en:'Log in / Register',hi:'लॉग इन / पंजीकरण'},
  {id:'dashboard',en:'My Dashboard',hi:'मेरा डैशबोर्ड'},
  {id:'saved-firms',en:'Saved Firms',hi:'सहेजी गई फर्में'},
  {id:'saved-comparisons',en:'Saved Comparisons',hi:'सहेजी गई तुलनाएँ'},
  {id:'my-simulations',en:'My Simulations',hi:'मेरे सिमुलेशन'},
  {id:'alerts',en:'Rule Change Alerts',hi:'नियम अलर्ट'},
  {id:'pro',en:'Pro',hi:'प्रो'},
  {id:'verified',en:'Verified Programs',hi:'सत्यापित कार्यक्रम'},
];

export const publicBeta = process.env.NEXT_PUBLIC_PUBLIC_BETA === '1';
export const betaSections = ['home','verified','compare','explorer','hidden-rules','calculator','simulator','learn'];
