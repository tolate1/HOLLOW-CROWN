using HollowCrown.Compatibility;
using Newtonsoft.Json.Linq;
using Newtonsoft.Json;
using System.Diagnostics;
var watch=Stopwatch.StartNew();
var data=JObject.Parse(File.ReadAllText("UnityCompatibilityTests/fixtures.generated.json"));
var bridge=new ChronicleSession(File.ReadAllText("Unity/Assets/Resources/WorldKernel.txt"));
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
}
int done=0;
foreach(var c in data["cases"])
{
 var source=c["world"];Ok(JObject.Parse(bridge.Import(source.ToString(Formatting.None))),"fixture import");
 string method=(string)c["method"];var result=Ok(Command(method,(JArray)c["args"]),method);
 Equal(result["world"],c["expected"],method+" parity");Equal(State(),c["expected"],method+" persisted");
 Console.WriteLine($"PASS {++done}: {method} ({watch.Elapsed.TotalSeconds:F1}s)");
}
var catalog=Ok(Command("catalog"),"catalog")["result"];
Console.WriteLine(new JObject{["assertions"]=assertions,["cases"]=done,["registeredMutators"]=catalog["commands"].Count(),["covered"]=data["covered"],["missing"]=data["missing"],["suiteFailures"]=data["suiteFailures"],["elapsedSeconds"]=watch.Elapsed.TotalSeconds}.ToString(Formatting.None));
