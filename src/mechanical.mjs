export class Machine {
 constructor(n=4){
 this.cylinders=Array.from({length:n},()=>({rod:1,piston:1,rings:1}))
 }
 step(dt,{rpm=1000,gas=.5,heat=90,oil=1,impact=0,brake=0,speed=0}={}){
 if(!(dt>0&&dt<=1)) throw RangeError('Step must be in (0,1]')
 const wear=(v,rate)=>Math.max(0,v-dt*Math.max(0,rate))
 this.angle=((this.angle||0)+(this.running===false?(this.start?220:0):rpm)*6*dt)%720
 const ambientHeat=heat
 heat+=12*(6-(this.coolant??6))
 let output=0
 for(const [i,c] of this.cylinders.entries()){
 const phase=(this.angle+720*i/this.cylinders.length)%720
 c.travel=(1-Math.cos(phase*Math.PI/180))/2
 c.powerStroke=phase<180
 if(this.mode!=='EV'&&this.running!==false){
 c.rod=wear(c.rod,(rpm/8000-1+(.5-Math.min(.5,oil)))*2*(1+i*.02))
 c.piston=wear(c.piston,(heat-125)*gas/100)
 if(heat>145)this.blown=true
 if(rpm>(this.chain?10500:9000))this.snapped=true
 c.rings=wear(c.rings,(.3-oil)*rpm/5000)
 }
 c.bar=this.snapped||!c.rod?0:12*c.piston*c.rings*(this.blown&&i<2?.35:1)
 output+=c.bar/12/this.cylinders.length
 }
 this.radiator=Math.max(this.radiator||0,impact)
 this.coolant=wear(this.coolant??6,this.radiator+(this.blown?.2:0))
 this.temperature=ambientHeat+12*(6-this.coolant)
 this.dent=Math.max(this.dent||0,impact)
 this.capacity=50-20*this.dent
 this.fuel=wear(Math.min(this.fuel??40,this.capacity),this.dent-.4)
 const deliver=powered=>{
 this.pressure=this.mode!=='EV'&&powered&&this.fuel>0?3*(this.filter??1):0
 output*=Math.min(1,this.pressure/(1+2*gas))
 this.fuel=wear(this.fuel,output*rpm*(gas+.05)*(this.burn??1)/500000)
 }
 const charge=amps=>{
 const generation=(this.mode==='EV'&&this.kwh>0||this.running&&rpm>800&&!this.alternatorFault)?60:0
 this.ah=Math.min(60,Math.max(0,(this.ah??45)+(generation-amps)*dt/3600))
 this.volts=generation?14:Math.min(12.6,this.ah*6)
 }
 this.running??=this.mode!=='EV'
 this.wires??={pump:true,ecu:true,starter:true}
 const loads={pump:6,ecu:3,starter:this.start&&!this.running?150:0}
 this.fuses??={pump:10,ecu:5,starter:200}
 let amps=0
 const live={}
 for(const [key,load] of Object.entries(loads)){
 if(!this.wires[key])continue
 if(load>this.fuses[key])this.fuses[key]=0
 if(this.fuses[key]){live[key]=true;amps+=load}
 }
 charge(amps)
 this.crank=live.starter&&loads.starter&&this.volts>9?(this.crank||0)+dt:0
 this.running=!!((this.running||this.crank>=.4)&&live.ecu&&this.volts>9&&live.pump&&this.fuel&&output&&this.filter!==0)
 if(this.mode==="EV")this.running=false
 if(!this.running)output=0
 deliver(live.pump&&this.volts>9)
 const map=this.map??[1,1,1]
 if(rpm>(this.limit??7200))output=0
 this.torque=200*gas*output*map[rpm<2000?0:rpm<4500?1:2]
 this.gear??=0
 if(!(this.shift>0)){
 const next=this.selectedGear??Math.max(0,Math.min(3,this.gear+(rpm>3500+gas*2000?1:rpm<1500?-1:0)))
 if(next!==this.gear){this.gear=next;this.shift=.3}
 }
 this.shift=wear(this.shift||0,1)
 this.ratio=this.selectedRatio??[3,1.8,1,.75][this.gear]
 this.pack=Math.min(1-this.shift/.3,this.hydraulic??1)
 this.slip=Math.max(0,1-(this.inputRPM??speed*30*this.ratio)/Math.max(1,rpm))
 this.locked=this.gear>=2&&this.slip<.1
 let drive=this.torque*this.ratio*this.pack*(this.locked?1:1+this.slip)
 const distribute=value=>{
 value*=this.range==='4L'?2.5:1
 this.front=this.range==='4L'||this.range==='4H'?value/2:0
 this.rear=value-this.front
 }
 this.hub=this.portal?1.6:1
 this.clearanceMM=this.portal?320:220
 this.kwh??=20
 const electric=this.mode==='EV'||this.mode==='Hybrid'
 this.motor=electric&&!brake?Math.min(250*gas,this.kwh*3600000/dt/Math.max(10,speed*3)):0
 this.kwh=wear(this.kwh,this.motor*Math.max(10,speed*3)/3600000)
 drive+=this.motor
 this.regen=electric&&speed>0&&this.driven!==false?Math.min(150*brake*(this.recovery??1),(40-this.kwh)*3600000/dt/(speed*3*.8)):0
 const recovered=this.regen*speed*3*.8*dt/3600
 this.recovered=(this.recovered||0)+recovered
 this.kwh=Math.min(40,this.kwh+recovered/1000)
 distribute((brake?-this.regen:drive)*this.hub)
 this.km=(this.km||0)+speed*dt/3600
 this.due=this.km>=(this.next??10000)
 }
 service(){
 this.next=(this.km||0)+(this.interval??10000)
 this.due=false
 this.filter=1
 this.coolant=6
 }
}

