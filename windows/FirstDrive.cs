using Relay;
public class FirstDrive:Plugin {
 bool awarded;
 public override void Tick(State s, Output output){
  if(s.time<0.1)awarded=false;
  if(!awarded && s.time>=0.1){awarded=true;output.points=25;output.message="Welcome to the proving ground";output.item="Repair";}
 }
}
