export const departments = [
 ['electronics','Electronics','electronics headphones camera'], ['laptops','Laptops & PCs','laptop computer desktop'], ['phones','Phones & Tablets','smartphone mobile iphone tablet'], ['gaming','Gaming','gaming console controller'], ['fashion','Fashion','clothing apparel dress fashion'], ['footwear','Footwear','shoe sneakers footwear'], ['accessories','Accessories','watch bag glasses sunglasses'], ['home','Home & Kitchen','furniture kitchen home appliance'], ['beauty','Beauty & Personal Care','skincare makeup beauty'], ['sports','Sports & Fitness','fitness equipment sports cycling'], ['books','Books & Stationery','books notebook stationery'], ['toys','Toys & Games','toys board games'], ['automotive','Automotive','car accessories motorbike'], ['pets','Pet Supplies','pet dog cat food'], ['grocery','Grocery','grocery food pantry'], ['garden','Garden & Tools','garden tools DIY'], ['other','Other products','other products']
];
const groups = [
 ['laptops',/\b(laptops?|notebooks?|macbook|chromebook|desktops?|pcs?|thinkpad|vivobook|ideapad)\b/i],
 ['phones',/\b(iphone|smartphones?|phones?|mobile|tablet|ipad|galaxy s\d+)\b/i],
 ['gaming',/\b(playstation|ps5|xbox|switch|console|controllers?|gaming consoles?)\b/i],
 ['footwear',/\b(shoes?|sneakers?|trainers?|sandals?|boots?|footwear|runners?)\b/i],
 ['fashion',/\b(jackets?|t[ -]?shirts?|tees?|jeans?|denim|suits?|dresses|dress|hoodies|clothing|apparel|fashion)\b/i],
 ['accessories',/\b(bags?|backpacks?|glasses|sunglasses|watches?|jewelry|jewellery|accessories)\b/i],
 ['beauty',/\b(beauty|skincare|makeup|sunscreen|shampoo|perfume|face wash)\b/i],
 ['sports',/\b(fitness|dumbbells?|bicycle|cycling|sports|sportswear|yoga|treadmill)\b/i],
 ['home',/\b(home|kitchen|furniture|sofa|chair|mixer|blender|vacuum|refrigerator|microwave|appliances?)\b/i],
 ['books',/\b(books?|stationery|pens?|pencils?|novel)\b/i],
 ['toys',/\b(toys?|lego|board games?|puzzles?)\b/i],
 ['automotive',/\b(automotive|car|motorbike|motorcycle|helmet|tyre|tires?)\b/i],
 ['pets',/\b(pet|dog|cat|aquarium)\b/i],
 ['grocery',/\b(grocery|groceries|food|rice|pasta|tea|coffee|pantry)\b/i],
 ['garden',/\b(garden|tools?|drill|plants?|diy)\b/i],
 ['electronics',/\b(electronics|headphones|earbuds|camera|monitor|television|tv|speaker|keyboard|mouse|charger)\b/i]
];
export function departmentFor(text='') {return groups.find(([,r])=>r.test(text))?.[0]||'other';}
export const localDept = cat => ['sneakers','running-shoes'].includes(cat)?'footwear':['bags','glasses'].includes(cat)?'accessories':['jackets','t-shirts','jeans','suits'].includes(cat)?'fashion':departmentFor(cat);
export const departmentName = id => departments.find(d=>d[0]===id)?.[1]||'Other products';
// These are discovery suggestions, not inventory or merchant listings. No invented prices, ratings, stock or specs.
const suggestions = [
 ['ASUS ROG Strix gaming laptop','ASUS','laptops','gaming laptop computer rog strix'],['ASUS ROG Zephyrus gaming laptop','ASUS','laptops','gaming laptop computer rog zephyrus'],['Lenovo Legion gaming laptop','Lenovo','laptops','gaming laptop computer'],['HP Victus gaming laptop','HP','laptops','gaming laptop computer'],['Apple MacBook Air','Apple','laptops','macbook laptop notebook'],['Dell XPS laptop','Dell','laptops','computer notebook'],['Apple iPhone','Apple','phones','iphone smartphone mobile'],['Samsung Galaxy S series','Samsung','phones','android smartphone mobile'],['Google Pixel phone','Google','phones','android smartphone mobile'],['OnePlus smartphone','OnePlus','phones','android mobile'],['Apple iPad','Apple','phones','tablet'],['Sony WH-1000XM5 headphones','Sony','electronics','wireless headphones noise cancelling'],['Samsung Galaxy Buds','Samsung','electronics','wireless earbuds'],['Logitech MX Master mouse','Logitech','electronics','computer mouse'],['Canon EOS R50 camera','Canon','electronics','mirrorless camera'],['LG UltraGear monitor','LG','electronics','gaming monitor'],['Sony PlayStation 5','Sony','gaming','ps5 console'],['Xbox Series X','Microsoft','gaming','console'],['Nintendo Switch','Nintendo','gaming','console'],['Nike Air Max shoes','Nike','footwear','sneakers shoes'],['Adidas Ultraboost shoes','Adidas','footwear','running shoes'],['Levi’s 501 jeans','Levi’s','fashion','denim clothing'],['Uniqlo AIRism T-shirts','Uniqlo','fashion','tee apparel'],['Casio G-Shock watch','Casio','accessories','watch'],['Ray-Ban Wayfarer sunglasses','Ray-Ban','accessories','glasses'],['Dyson V8 vacuum','Dyson','home','vacuum cleaner appliance'],['Philips air fryer','Philips','home','kitchen appliance'],['IKEA office chair','IKEA','home','furniture chair'],['CeraVe cleanser','CeraVe','beauty','skincare face wash'],['Neutrogena sunscreen','Neutrogena','beauty','skincare'],['Decathlon dumbbells','Decathlon','sports','fitness equipment'],['Yoga mat','', 'sports','exercise fitness'],['Atomic Habits book','', 'books','book productivity'],['A4 notebooks','', 'books','stationery notebook'],['LEGO Technic building sets','LEGO','toys','toy construction'],['Monopoly board game','Hasbro','toys','board game'],['Car phone mount','','automotive','car accessory'],['Bosch cordless drill','Bosch','garden','tools diy'],['Dog harness','','pets','dog accessory'],['Cat scratching post','','pets','cat furniture'],['Basmati rice','','grocery','rice grocery'],['Coffee beans','','grocery','coffee pantry']
];
export const discoverySuggestions = suggestions.map(([name,brand,department,description],i)=>({id:'guide-'+i,name,brand,department,description,kind:'guide'}));
export const words = q=>String(q||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
const stop=new Set(['a','an','the','i','want','need','find','show','me','some','for','please','best','buy','looking','to','of','in','and','products','product','search','recommend','new','cheapest','cheap','top','rated','with','under','below','budget','within','up','less','than','up']);
export function tokens(q){return words(q).filter(t=>!stop.has(t)).map(t=>t.length>3&&t.endsWith('s')?t.slice(0,-1):t);}
export function localRecord(p,country='IN',convert=x=>x){return {id:'local-'+p._id,localId:p._id,kind:'local',name:p.name,brand:p.brand,department:localDept(p.category),category:p.category,description:p.description,image:p.colors?.[0]?.image||p.image,price:p.price==null?null:convert(p.price,country),currency:{IN:'INR',US:'USD',GB:'GBP',DE:'EUR'}[country]||'INR',rating:p.rating,reviewCount:p.reviewCount,source:'STRIDE catalog',colors:p.colors?.map(c=>c.name),sizes:p.sizes,specifications:Array.isArray(p.specifications)?p.specifications:[],materials:p.materials,stock:Object.values(p.stockByVariant||{}).length?Object.values(p.stockByVariant).reduce((s,n)=>s+Number(n),0):null};}
export function matchingRecords(query,records,department=''){
 const t=tokens(query);
 return records.filter(p=>!department||p.department===department).map(p=>{
 const aliases=p.department==='footwear'?'shoe footwear sneakers':p.department==='phones'?'phone smartphone mobile':p.department==='laptops'?'laptop computer notebook':p.department==='fashion'?'fashion clothing apparel':p.department==='accessories'?'accessories': '';
 const fields=new Set(tokens([p.name,p.brand,p.department,p.category,p.description,aliases,...(p.colors||[]),...(p.sizes||[])].join(' ')));
 const direct=t.filter(x=>fields.has(x)).length;
 return {p,score:direct};
 }).filter(x=>!t.length||x.score===t.length).sort((a,b)=>b.score-a.score).map(x=>x.p);
}
export function marketplaceLinks(query, country='IN'){
 const q=encodeURIComponent(query.trim()); const amazon={IN:'www.amazon.in',US:'www.amazon.com',GB:'www.amazon.co.uk',DE:'www.amazon.de'}[country]||'www.amazon.in';
 return [{name:'Google Shopping',url:'https://www.google.com/search?tbm=shop&q='+q+'&gl='+country.toLowerCase()},{name:'Amazon',url:'https://'+amazon+'/s?k='+q},...(country==='IN'?[{name:'Flipkart',url:'https://www.flipkart.com/search?q='+q}]:[])];
}
