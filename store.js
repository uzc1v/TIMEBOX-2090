const Store={
 key:'timebox2090:',
 get(k,d){try{const v=localStorage.getItem(this.key+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(this.key+k,JSON.stringify(v))}catch(e){console.error('Storage error',e)}}
};
