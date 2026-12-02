using Godot;
using HollowCrown.Client;
using System;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

public partial class Game : Control
{
    readonly System.Collections.Generic.Dictionary<string,double> phaseLuma=new();
    async System.Threading.Tasks.Task Capture(string name)
    {
        await ToSignal(GetTree(),SceneTree.SignalName.ProcessFrame);if(qaHeadless)return;
        await ToSignal(RenderingServer.Singleton,RenderingServer.SignalName.FramePostDraw);
        var path=System.IO.Path.Combine(qaDir,name+".png");
        var im=GetViewport().GetTexture().GetImage();if(im==null||im.IsEmpty()||im.SavePng(path)!=Error.Ok)throw new Exception("Capture failed: "+name);
        if(new System.IO.FileInfo(path).Length<5000)throw new Exception("Empty capture");
        if(name=="09-capital"||name=="10-dusk"||name=="11-night"){
            int w=im.GetWidth(),h=im.GetHeight(),count=0;double sum=0;
            for(int y=(int)(h*.30);y<(int)(h*.73);y+=4)for(int x=(int)(w*.12);x<(int)(w*.62);x+=4){var c=im.GetPixel(x,y);sum+=(.2126*c.R+.7152*c.G+.0722*c.B)*255;count++;}
            phaseLuma[name]=sum/count;
        }
    }
    async void RunQa()
    {
        try {
            System.IO.Directory.CreateDirectory(qaDir);
            if(canvas.DisplayMode!=ViewMode.Map)throw new Exception("Map render mode");
            await Capture("01-world");
            if(menu.Groups.Count<2||groups.ItemCount!=menu.Groups.Count)throw new Exception("Menu projection");
            int initialGroup=menu.SelectedIndex;
            int alternate=(initialGroup+1)%menu.Groups.Count;
            groups.Select(alternate);groups.EmitSignal(OptionButton.SignalName.ItemSelected,(long)alternate);
            if(menu.SelectedIndex!=alternate||actions.GetChildCount()!=menu.Selected.Actions.Count)throw new Exception("Menu selection signal");
            string chosen=menu.Selected.Name;
            Refresh();
            if(menu.Selected.Name!=chosen||groups.Selected!=menu.SelectedIndex)throw new Exception("Menu selection persistence");
            groups.Select(initialGroup);groups.EmitSignal(OptionButton.SignalName.ItemSelected,(long)initialGroup);
            SetMode(ViewMode.District);if(canvas.DisplayMode!=ViewMode.District)throw new Exception("District render mode");await Capture("02-district");
            var d=Call("district",new JArray((string)world["hero"]["location"]))["result"];
            var hall=d["buildings"].First(b=>new[]{"hall","elder"}.Contains((string)b["type"]));
            if((int)d["layoutVersion"]!=5)throw new Exception("New chronicle did not select layout 5");
            var destination=(JObject)hall["entrance"].DeepClone();
            // Invoke the same canvas pointer handler as an in-game click on the hall footprint.
            var hallFootprint=hall["footprint"]??hall;
            var click=canvas.WorldToCanvas(new Vector2((float)hallFootprint["x"]+(float)hallFootprint["w"]/2,(float)hallFootprint["y"]+(float)hallFootprint["h"]/2));
            canvas._GuiInput(new InputEventMouseButton{ButtonIndex=MouseButton.Left,Pressed=true,Position=click});
            if(!navigation.IsWalking||canvas.VisualHero==null)throw new Exception("Route not started");
            SetMode(ViewMode.Map);
            if(navigation.Mode!=ViewMode.District)throw new Exception("Navigation during route");
            bool saveBlocked=false;
            try{Save();}catch(InvalidOperationException){saveBlocked=true;}
            if(!saveBlocked)throw new Exception("Save during route");
            var walkingWorld=world.DeepClone();
            int routeFrames=0;
            while(navigation.IsWalking&&routeFrames++<10000)AdvanceRoute(1.0/60);
            if(navigation.IsWalking||canvas.VisualHero!=null||!JToken.DeepEquals(world,walkingWorld))throw new Exception("Route playback invariant");
            if((int)world["hero"]["scene"]["x"]!=(int)destination["x"]||(int)world["hero"]["scene"]["y"]!=(int)destination["y"])throw new Exception("Route endpoint");
            if(message.Text!="Действие выполнено")throw new Exception("Arrival action feedback missing");
            await Capture("03-arrival");
            // Actual wheel input selects close view; the world state must be unchanged.
            var detailWorld=world.DeepClone();float overviewScale=canvas.ViewScale;int builds=canvas.TerrainBuilds;
            canvas._GuiInput(new InputEventMouseButton{ButtonIndex=MouseButton.WheelUp,Pressed=true,Position=canvas.Size/2});
            await Capture("12-close-view");
            if(!canvas.DistrictDetail||canvas.ViewScale<overviewScale*2||!JToken.DeepEquals(world,detailWorld)||canvas.TerrainBuilds!=builds)throw new Exception("Detail camera or terrain cache");
            if(!compactStatus.Visible||info.Visible)throw new Exception("Compact status default");
            var vitals=world["hero"]["vitals"];if(needs[0].Value!=(int)vitals["health"]||needs[1].Value!=(int)vitals["hunger"]||needs[2].Value!=(int)vitals["fatigue"])throw new Exception("Needs indicator mismatch");
            var closeClick=canvas.WorldToCanvas(new Vector2((float)hallFootprint["x"]+(float)hallFootprint["w"]/2,(float)hallFootprint["y"]+(float)hallFootprint["h"]/2));
            canvas._GuiInput(new InputEventMouseButton{ButtonIndex=MouseButton.Left,Pressed=true,Position=closeClick});
            if(navigation.IsWalking||!JToken.DeepEquals(world,detailWorld)||!canvas.DistrictDetail)throw new Exception("Close view entrance click");
            detailsButton.EmitSignal(Button.SignalName.Pressed);if(!info.Visible)throw new Exception("Full status accessibility");
            detailsButton.EmitSignal(Button.SignalName.Pressed);if(info.Visible)throw new Exception("Compact status restore");
            canvas._GuiInput(new InputEventMouseButton{ButtonIndex=MouseButton.WheelDown,Pressed=true,Position=canvas.Size/2});
            if(canvas.DistrictDetail||!JToken.DeepEquals(world,detailWorld))throw new Exception("Overview restore");
            // Exercise a real interior at the same hall used for the route test.
            Execute("enter",new JArray((string)hall["id"]));
            if(world["hero"]["room"] is not JObject||canvas.DisplayMode!=ViewMode.District)throw new Exception("Interior render mode");
            await Capture("07-interior");
            Execute("leave",new JArray());
            if(world["hero"]["room"] is JObject)throw new Exception("Interior exit");
            var day=(int)world["day"];Call("advance",new JArray(1));if((int)world["day"]!=day+1)throw new Exception("Day");
            Save();var previous=world.DeepClone();Load();if(!JToken.DeepEquals(world,previous))throw new Exception("Save roundtrip");
            // Prepared combat fixture. Uses original combat engine and actual frame input.
            var fixture=(JObject)world.DeepClone();
            fixture["hero"]["legalStatus"]="free";foreach(var c in fixture["hero"]["knowledge"]["cases"])c["paid"]=true;
            fixture["hero"]["vitals"]["health"]=100;
            fixture["hero"]["gear"]["items"]=JArray.Parse("[{\"id\":\"sword\",\"condition\":100,\"quality\":2}]");
            fixture["hero"]["gear"]["equipped"]=JObject.Parse("{\"weapon\":\"sword\",\"armor\":null,\"shield\":null}");
            Call("import",new JArray(fixture.ToString(Formatting.None)));
            Call("patrol",new JArray("spar"));
            Execute("battleStart",new JArray("godot_qa"));if(canvas.DisplayMode!=ViewMode.Battle)throw new Exception("Battle render mode");await Capture("04-combat");
            int ticks=0;while(battle!=null&&ticks++<1400)
            {
                var h=WorldPoint(battle["hero"]);var e=WorldPoint(battle["enemy"]);var dxy=e-h;bool hit=dxy.Length()<=22;
                BattleCommand("battleTick",new JArray(.025,hit?0:Math.Sign(dxy.X),hit||Math.Abs(dxy.Y)<=3?0:Math.Sign(dxy.Y),hit,false));
                if(ticks==18&&battle!=null)await Capture("05-combat-motion");
            }
            if(battle!=null||(int)world["hero"]["adventure"]["wins"]!=1||!(bool)world["hero"]["alive"])throw new Exception("Combat outcome");
            if(cues.Count!=9||cueCount==0)throw new Exception("Audio resources/events missing");
            if((int?)world["districtLayout"]!=5)throw new Exception("Layout version lost in battle");
            if((int)world["version"]!=23||world["governance"]==null||world["regional"]==null||world["delegation"]==null||world["royal"]==null||world["court"]==null||world["families"]==null)throw new Exception("v23 family state lost in battle");
            if(canvas.DisplayMode!=ViewMode.District)throw new Exception("Return render mode");
            await Capture("06-returned");
            // Generate real fresh chronicles rather than teleporting a hero into prepared screenshots.
            var completedWorld=(JObject)world.DeepClone();
            foreach(var sample in new[]{(Seed:"art05-visual-1",Type:"деревня",Frame:"08-village"),(Seed:"art05-visual-31",Type:"столица",Frame:"09-capital")})
            {
                NewWorld(sample.Seed);
                var town=world["settlements"].First(t=>(string)t["id"]==(string)world["hero"]["location"]);
                if((string)town["type"]!=sample.Type||(int?)world["districtLayout"]!=5)throw new Exception("Visual settlement fixture changed: "+sample.Seed);
                SetMode(ViewMode.District);await Capture(sample.Frame);
                if(sample.Type=="столица"){
                    var residential=(JObject)Call("district",new JArray((string)world["hero"]["location"]))["result"];
                    var privateHome=residential["buildings"].First(b=>(string)b["type"]=="residence");
                    if((string)privateHome["owner"]!="residents"||(int)privateHome["householdCount"]<1)throw new Exception("Residential projection");
                    var homeTarget=(JObject)privateHome["entrance"].DeepClone();
                    Execute("walk",new JArray(homeTarget));int homeFrames=0;
                    while(navigation.IsWalking&&homeFrames++<10000)AdvanceRoute(1.0/60);
                    if(navigation.IsWalking||(int)world["hero"]["scene"]["x"]!=(int)homeTarget["x"]||(int)world["hero"]["scene"]["y"]!=(int)homeTarget["y"])throw new Exception("Residential route");
                    canvas.SetDistrictDetail(true);await Capture("13-residential");canvas.SetDistrictDetail(false);
                    Execute("nextPhase",new JArray());Execute("nextPhase",new JArray());if((int)world["phase"]!=2)throw new Exception("Dusk phase");await Capture("10-dusk");Execute("nextPhase",new JArray());if((int)world["phase"]!=3)throw new Exception("Night phase");await Capture("11-night");}
            }
            if(!qaHeadless&&!(phaseLuma.Count==3&&phaseLuma["09-capital"]>phaseLuma["10-dusk"]&&phaseLuma["11-night"]<phaseLuma["09-capital"]*.85&&phaseLuma["11-night"]<phaseLuma["10-dusk"]))throw new Exception("Lighting contrast regression");
            Call("import",new JArray(completedWorld.ToString(Formatting.None)));Refresh();
            System.IO.File.WriteAllText(System.IO.Path.Combine(qaDir,"runtime-report.json"),new JObject{["status"]="passed",["engine"]="Godot",["schema"]=world["version"],["ticks"]=ticks,["routeFrames"]=routeFrames,["routePlaybackVerified"]=true,["pointerApproachVerified"]=true,["detailCameraVerified"]=true,["residentialRouteVerified"]=true,["closePointerVerified"]=true,["needsValueVerified"]=true,["compactStatusVerified"]=true,["terrainCacheVerified"]=true,["phaseLuma"]=JObject.FromObject(phaseLuma),["arrivalFeedbackVerified"]=true,["menuProjectionVerified"]=true,["renderModesVerified"]=true,["width"]=GetViewportRect().Size.X,["height"]=GetViewportRect().Size.Y,["windowWidth"]=GetWindow().Size.X,["windowHeight"]=GetWindow().Size.Y,["graphical"]=!qaHeadless,["audioAssets"]=cues.Count,["audioEvents"]=cueCount,["fixture"]="prepared legal armed hero"}.ToString());
            GetTree().Quit(0);
        }catch(Exception e){GD.PushError(e.ToString());System.IO.File.WriteAllText(System.IO.Path.Combine(qaDir,"failure.txt"),e.ToString());GetTree().Quit(1);}
    }
}
