using HollowCrown.Compatibility;
using Newtonsoft.Json.Linq;
using Newtonsoft.Json;
using System.Diagnostics;
var watch=Stopwatch.StartNew();
var data=JObject.Parse(File.ReadAllText("KernelTests/fixtures.generated.json"));
var bridge=new ChronicleSession(File.ReadAllText("Godot/Content/WorldKernel.txt"));
int assertions=0;
void Check(bool ok,string message){assertions++;if(!ok)throw new Exception(message);}
JObject Command(string method,JArray args=null)=>JObject.Parse(bridge.Command(method,(args??new JArray()).ToString(Formatting.None)));
JObject Ok(JObject r,string label){Check((bool?)r["ok"]==true,label+": "+r["error"]);return r;}
JToken State()=>Ok(Command("snapshot"),"snapshot")["world"];
void Equal(JToken a,JToken b,string label){Check(JToken.DeepEquals(a,b),label);}
foreach(var w in data["worlds"])
{
 var generated=JObject.Parse(bridge.Generate((string)w["seed"]));Equal(Ok(generated,"generate")["world"],w,"generate parity");
 Equal(Ok(JObject.Parse(bridge.Import(w.ToString(Formatting.None))),"import")["world"],w,"import parity");
 var bad=(JObject)w.DeepClone();bad["hero"]["gold"]=(long)bad["hero"]["gold"]+1;
 Check((bool?)JObject.Parse(bridge.Import(bad.ToString(Formatting.None)))["ok"]==false,"reject counterfeit money");Equal(State(),w,"failed import atomic");
 Check((bool?)Command("eval",new JArray("1+1"))["ok"]==false,"arbitrary code rejected");Equal(State(),w,"forbidden command atomic");
 Check((bool?)Command("trade",new JArray("bread",999999,"buy"))["ok"]==false,"invalid quantity");Equal(State(),w,"failed action atomic");
 var menu=Ok(Command("menu"),"context menu")["result"];
 Check(menu["groups"]["Время и быт"].Any(),"time menu");
 var d=Ok(Command("district",new JArray((string)w["hero"]["location"])),"district")["result"];
 var b=d["buildings"].First(b=>new[]{"hall","elder"}.Contains((string)b["type"]));
 var target=new JObject{["x"]=(int)b["x"]+28,["y"]=(int)b["y"]+52};
 var walked=Ok(Command("walk",new JArray(target)),"walk");
 Check((int)walked["world"]["hero"]["scene"]["x"]==(int)target["x"]&&(int)walked["world"]["hero"]["scene"]["y"]==(int)target["y"],"walk endpoint");
 Ok(Command("menu"),"menu after walk");Ok(Command("residentPositions"),"resident positions");
 Check((bool?)Command("walk",new JArray(new JObject{["x"]=-1,["y"]=-1}))["ok"]==false,"blocked route");
 Equal(State(),walked["world"],"failed walk atomic");
}
int done=0;
foreach(var c in data["cases"])
{
 var source=c["world"];Ok(JObject.Parse(bridge.Import(source.ToString(Formatting.None))),"fixture import");
 string method=(string)c["method"];var result=Ok(Command(method,(JArray)c["args"]),method);
 Equal(result["world"],c["expected"],method+" parity");Equal(State(),c["expected"],method+" persisted");
 Console.WriteLine($"PASS {++done}: {method} ({watch.Elapsed.TotalSeconds:F1}s)");
}
// Drive the original real-time engine, not a synthetic result.
var combatFixture=data["cases"].First(c=>(string)c["method"]=="fight")["world"];
Ok(JObject.Parse(bridge.Import(combatFixture.ToString(Formatting.None))),"real-time fixture");
var live=Ok(Command("battleStart",new JArray("native_live_test")),"headless combat start");
Check(live["geometry"].Count()>0,"legacy stage geometry");
Check((bool?)live["result"]["playing"]==true,"real-time active");
var startFrame=live["result"];var position=(double)startFrame["hero"]["x"];
for(int i=0;i<25;i++)live=Ok(Command("battleTick",new JArray(.025,-1,0,false,false)),"real-time frame");
Check((double)live["result"]["hero"]["x"]<position,"real movement");
var saved=Ok(Command("battleCheckpoint"),"battle checkpoint");
Check((bool?)saved["paused"]==true,"pause");
var cp=saved["world"]["hero"]["adventure"]["encounter"]["realtime"]["checkpoint"];
Check(cp.Type==JTokenType.Object,"checkpoint saved");
live=Ok(Command("battleStart",new JArray("native_resume_test")),"resume original battle");
Check(Math.Abs((double)live["result"]["hero"]["x"]-(double)cp["x"])<.0001,"resume position");
var retreat=Ok(Command("battleRetreat"),"real retreat");
Check((bool?)retreat["finished"]==true,"real encounter resolved");
Check(retreat["world"]["hero"]["adventure"]["encounter"].Type==JTokenType.Null,"world returned");
var catalog=Ok(Command("catalog"),"catalog")["result"];
Check(!data["missing"].Any()&&!data["suiteFailures"].Any(),"all mutators have successful cases");
Console.WriteLine(new JObject{["assertions"]=assertions,["cases"]=done,["registeredMutators"]=catalog["commands"].Count(),["covered"]=data["covered"],["missing"]=data["missing"],["suiteFailures"]=data["suiteFailures"],["elapsedSeconds"]=watch.Elapsed.TotalSeconds}.ToString(Formatting.None));

CombatInputTests.Run();
NavigationTests.Run();
MenuPresentationTests.Run();
RenderProjectionTests.Run();
DistrictCameraTests.Run();
DistrictSceneryTests.Run();
ChronicleHudTests.Run();
DistrictLifeTests.Run();
DistrictAtmosphereTests.Run();
DistrictCommuteTests.Run();
InteriorSceneTests.Run();
CharacterVisualTests.Run();
SessionArchitectureTests.Run(File.ReadAllText("Godot/Content/WorldKernel.txt"));
