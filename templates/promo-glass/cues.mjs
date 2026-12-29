// The words and the moments. Picture and sound both read this file, so they always agree. Seconds of the whole film.
export const accent='#B7FF36' // your brand colour
// Invented people only. [name, words, two initials or an icon name]. Up to 16.
export const messages=[
  ['Maya Rao','Do you have it in black?','MR'],['Dev Menon','Can I get it by Friday?','DM',1],['Anika Shah','Is my order on the way?','AS',2],['New order','Order #2048 confirmed','bag',3],
  ['Isha Patel','Do you ship to Mumbai?','IP',4],['Kiran Das','What about the warranty?','KD'],['Aarav Roy','When do you open?','AR',1],['Riya Nair','Could you send me a link?','RN',2],
  ['Nikhil Dev','Is there a better price?','ND',3],['Sam Joseph','Do you have a size guide?','SJ',4],['Sara Khan','When is the next drop?','SK'],['Leena Bose','Can I pick it up today?','LB',1]
]
export const chats=[
  ['Priya Sharma','Are you open on Sunday?','PS','10:02',1],['Maya Rao','Do you have it in black?','MR','10:01'],['Rahul Kumar','Thanks, order received','RK','09:51'],['Anjali Nair','What time do you close?','AN','09:30',2],
  ['Kiran Das','Can I pay on delivery?','KD','09:12'],['Riya Nair','Could you send me a link?','RN','08:45'],['Dev Menon','Can I get it by Friday?','DM','08:30']
]
export const clear=2.3                       // the cards move aside for the first words
export const tap=4.95,open=5.1               // a finger opens the first chat
export const lines=[
  {at:4,text:'Are you open on Sunday?'},
  {at:5.75,me:true,text:'Yes! From 10 am to 9 pm.'},
  {at:6.45,text:'Perfect, see you then.'}
]
export const chat=4,end=7.2                  // the first moment of scenes two and three, as in project.json
export const seconds=10
