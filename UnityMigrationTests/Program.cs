using HollowCrown.Core;
using Newtonsoft.Json.Linq;
using Newtonsoft.Json;
int assertions=0;
void Check(bool condition,string message){assertions++;if(!condition)throw new Exception(message);}
void Equal(JToken a,JToken b,string label){Check(JToken.DeepEquals(a,b),label);}
void Reject(Action act,string label){bool rejected=false;try{act();}catch(InvalidOperationException){rejected=true;}Check(rejected,label);}
var fixtures=JObject.Parse(File.ReadAllText(args.Length>0?args[0]:"UnityMigrationTests/fixtures.generated.json"));
foreach(var row in fixtures["generated"])
{
 var expected=row["expected"];var native=WorldGenerator.Generate((string)row["seed"]);Equal(native,expected,"seed parity "+row["seed"]);Equal(WorldSnapshot.NewSeed((string)row["seed"]).Copy(),expected,"seed validation");
}
var snapshots=(JArray)fixtures["snapshots"];
foreach(var snapshot in snapshots)
{
 var native=WorldSnapshot.Decode(snapshot.ToString(Formatting.None));Equal(native.Copy(),snapshot,"lossless import");Equal(JObject.Parse(native.Encode()),snapshot,"lossless export");
 var bad=native.Copy();bad["hero"]["gold"]=(long)bad["hero"]["gold"]+1;Reject(()=>WorldSnapshot.Validate(bad),"fake money");
 bad=native.Copy();bad["hero"]["cargo"]["wood"]=(long)bad["hero"]["cargo"]["wood"]+1;Reject(()=>WorldSnapshot.Validate(bad),"fake resource");
 bad=native.Copy();bad["hero"]["scene"]["x"]=13;Reject(()=>WorldSnapshot.Validate(bad),"blocked coordinate");
}
foreach(var row in fixtures["trades"])
{
 var native=WorldSnapshot.Decode((row["start"]??snapshots[(int)row["index"]]).ToString(Formatting.None));
 native.Trade((string)row["good"],1,(bool)row["buy"]);Equal(native.Copy(),row["expected"],"native trade parity");
}
foreach(var row in fixtures["districts"])
{
 var w=(JObject)snapshots[(int)row["index"]];var d=District.FromWorld(w,(string)w["hero"]["location"]);Check(d.Height==(int)row["expected"]["height"],"district height");
 var buildings=new JArray(d.Buildings.Select(b=>new JObject{["id"]=b.Id,["type"]=b.Type,["stage"]=b.Stage,["level"]=b.Level,["x"]=b.X,["y"]=b.Y}));
 Equal(buildings,row["expected"]["buildings"],"building layout parity");
 var target=new GridPoint((int)row["target"]["x"],(int)row["target"]["y"]);var scene=w["hero"]["scene"];var route=d.Route(new GridPoint((int)scene["x"],(int)scene["y"]),target);
 Equal(new JArray(route.Select(p=>new JObject{["x"]=p.X,["y"]=p.Y})),row["route"],"BFS parity");
}
foreach(var row in fixtures["steps"])
{
 var native=WorldSnapshot.Decode(snapshots[(int)row["index"]].ToString(Formatting.None));
 Check(!native.Step(new GridPoint(300,300)),"teleport rejected");
 foreach(var p in row["route"])Check(native.Step(new GridPoint((int)p["x"],(int)p["y"])),"step");
 Equal(native.Copy(),row["expected"],"movement parity");
}
Console.WriteLine($"Passed {assertions} native C# parity and invariant checks.");
