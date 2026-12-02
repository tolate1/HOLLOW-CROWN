using Godot;
using HollowCrown.Client;
using System;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

public partial class Game : Control
{
    async System.Threading.Tasks.Task Capture(string name)
    {
        await ToSignal(GetTree(),SceneTree.SignalName.ProcessFrame);if(qaHeadless)return;
        await ToSignal(RenderingServer.Singleton,RenderingServer.SignalName.FramePostDraw);
        var path=System.IO.Path.Combine(qaDir,name+".png");
        var im=GetViewport().GetTexture().GetImage();if(im==null||im.IsEmpty()||im.SavePng(path)!=Error.Ok)throw new Exception("Capture failed: "+name);
        if(new System.IO.FileInfo(path).Length<5000)throw new Exception("Empty capture");
    }
    async void RunQa()
    {
        try {
            System.IO.Directory.CreateDirectory(qaDir);
            if(canvas.DisplayMode!=ViewMode.Map)throw new Exception("Map render mode");
            if(canvas.DistrictArtCount!=62||canvas.DetailedBuildingCount!=10||canvas.AnimatedResidentCount!=18||canvas.InteriorArtCount!=26)throw new Exception("District art manifest/resolution");
            var initialHud=ChronicleHud.Project(world);
            if(chronicleGold.Text!=initialHud.Gold+" мон."||healthBar.Value!=initialHud.Health||hungerBar.Value!=initialHud.Hunger||fatigueBar.Value!=initialHud.Fatigue)throw new Exception("HUD data binding");
            if(detailsText.Text!=string.Join("\n",menu.Summary.Split('\n').Skip(4)))throw new Exception("HUD summary loss");
            await Capture("01-world");
            if(!qaHeadless&&(canvas.Size.X<450||canvas.Size.Y<300||sideRail.Size.X<300))throw new Exception("UI viewport minimum");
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
            canvas.ToggleDistrictOverview();if(!canvas.DistrictOverview)throw new Exception("Overview toggle");
            await Capture("07-district-overview");canvas.ToggleDistrictOverview();if(canvas.DistrictOverview)throw new Exception("Follow toggle");
            var d=Call("district",new JArray((string)world["hero"]["location"]))["result"];
            var hall=d["buildings"].First(b=>new[]{"hall","elder"}.Contains((string)b["type"]));
            var destination=new JObject{["x"]=(int)hall["x"]+28,["y"]=(int)hall["y"]+52};
            var artFrame=RenderProjection.District(world,(JObject)d,null);
            if((int?)world["districtLayout"]!=1||artFrame.Roads==null||!artFrame.Roads.Any(r=>r.Kind=="square"))throw new Exception("Generated district geometry missing");
            var artHall=artFrame.Buildings.First(b=>new[]{"hall","elder"}.Contains(b.Type));
            var artTarget=DistrictArt.ResolveTarget(artFrame,new Vector2(artHall.Position.X+10,artHall.Position.Y+10));
            if(artTarget!=new Vector2((int)destination["x"],(int)destination["y"]))throw new Exception("Facade target differs from kernel entrance");
            Execute("walk",new JArray(destination));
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
            var day=(int)world["day"];Call("advance",new JArray(1));if((int)world["day"]!=day+1)throw new Exception("Day");
            // The generated day-zero population is at home. Advance actual simulation first.
            var motionBaseline=world.DeepClone();
            // The daily advance resets phase to morning; the schedule only assigns work at noon.
            if((int)world["phase"]==0)Execute("nextPhase",new JArray());
            if((int)world["phase"]!=1)throw new Exception("Expected working phase");
            Refresh();
            int commutingResidents=canvas.CommutingResidents;
            if(commutingResidents<1)throw new Exception("No scheduled phase routes");
            int assignedVendors=canvas.AssignedVendors;
            int movingResidents=canvas.MovingResidents;
            if(movingResidents<1)throw new Exception("No scheduled resident movement on working day");
            int smokeSources=canvas.SmokeSourceCount;
            if(smokeSources<1||smokeSources>DistrictAtmosphere.SourceLimit)throw new Exception("Smoke source count");
            var animationWorld=world.DeepClone();
            canvas.ToggleDistrictOverview();
            int stalls=canvas.MarketStallCount;
            if(stalls<1||stalls>6)throw new Exception("Market furniture count");
            var residentStart=canvas.ResidentPositions();
            await Capture("09-town-motion-start");
            var point=canvas.FirstMarketPoint();
            if(point==null||!canvas.TryMarketPoint(point.Value,out var stallKind))throw new Exception("Stall hitbox");
            int oldGroup=menu.SelectedIndex;
            canvas._GuiInput(new InputEventMouseButton{Position=point.Value,ButtonIndex=MouseButton.Left,Pressed=true});
            if(menu.Selected?.Name!="Рынок"||!marketContext.Visible||!JToken.DeepEquals(world,animationWorld))throw new Exception("Market interaction");
            await Capture("10-market");
            var residentPoint=canvas.FirstResidentPoint();
            if(residentPoint==null||!canvas.TryResidentPoint(residentPoint.Value,out var selectedId))throw new Exception("Resident hitbox");
            canvas._GuiInput(new InputEventMouseButton{Position=residentPoint.Value,ButtonIndex=MouseButton.Left,Pressed=true});
            if(selectedResident!=selectedId||!residentContext.Visible||menu.Selected?.Name!="Жители"||!JToken.DeepEquals(world,animationWorld))throw new Exception("Resident interaction");
            if(!menu.Selected.Actions.Any(a=>a.Method=="talk"&&IsResidentAction(a)))throw new Exception("Resident talk missing");
            await Capture("11-resident");
            selectedResident="";
            groups.Select(oldGroup);groups.EmitSignal(OptionButton.SignalName.ItemSelected,(long)oldGroup);
            message.Text="Действие выполнено";
            canvas.AdvanceDistrictAnimation(1.25);
            await Capture("09-town-motion");
            if(residentStart.SequenceEqual(canvas.ResidentPositions()))throw new Exception("Resident poses unchanged");
            // Controlled 20 fps sequence of actual rendered frames, not a wall-clock performance test.
            int motionFrames=0;
            if(!qaHeadless&&GetWindow().Size.X==1280){
                System.IO.Directory.CreateDirectory(System.IO.Path.Combine(qaDir,"town-motion"));
                for(int i=0;i<60;i++){
                    canvas.AdvanceDistrictAnimation(.05);
                    await Capture("town-motion/frame-"+i.ToString("D3"));
                    motionFrames++;
                }
            }
            if(!JToken.DeepEquals(world,animationWorld))throw new Exception("Visual residents mutated world");
            canvas.ToggleDistrictOverview();
            Call("import",new JArray(motionBaseline.ToString(Formatting.None)));Refresh();
            var interiorBaseline=world.DeepClone();
            var testedRooms=new JArray();var roomSizes=new JArray();int roomWorkers=0,partitionedRooms=0,roomWorking=0,roomFixtures=0,workVideoFrames=0;bool roomLightingVerified=false,roomInteractionVerified=false;
            void WalkAndFinish(JObject target){
                Execute("walk",new JArray(target));
                int frames=0;while(navigation.IsWalking&&frames++<10000)AdvanceRoute(1.0/60);
                if(navigation.IsWalking)throw new Exception("Interior route timeout");
            }
            var roomBuildings=((JArray)Call("district",new JArray((string)world["hero"]["location"]))["result"]["buildings"])
                .Where(b=>(int?)b["stage"]==3&&(string)b["owner"]=="public"&&new[]{"hall","elder","inn","church","library","guild","market"}.Contains((string)b["type"]))
                .GroupBy(b=>(string)b["type"]).Select(g=>g.First()).Take(5).ToArray();
            foreach(var b in roomBuildings){
                string id=(string)b["id"],kind=(string)b["type"];
                WalkAndFinish(new JObject{["x"]=(int)b["x"]+28,["y"]=(int)b["y"]+52});
                Execute("enter",new JArray(id));
                if((string)world["hero"]["room"]["building"]!=id)throw new Exception("Enter room");
                var layout=(JObject)Call("layout",new JArray(id))["result"];
                var frame=RenderProjection.District(world,layout,null);
                if((int?)world["roomLayout"]!=3||frame.Width==200&&frame.Height==144)throw new Exception("New room geometry missing");
                roomSizes.Add($"{frame.Width}x{frame.Height}");
                if(frame.Fixtures.Count<1)throw new Exception("Missing room furniture");roomFixtures+=frame.Fixtures.Count;
                if(frame.Walls.Count>0){if(frame.Walls.Count!=2)throw new Exception("Partition geometry");partitionedRooms++;}
                var station=frame.Stations[0];
                if(InteriorArt.Resolve(frame,new Vector2(station.Position.X+2,station.Position.Y+2))!=new Vector2(station.Approach.X,station.Approach.Y))throw new Exception("Station hit geometry");
                WalkAndFinish(new JObject{["x"]=station.Approach.X,["y"]=station.Approach.Y});
                if(!((JArray)Call("available")["result"]).Any(s=>(string)s["id"]==station.Id))throw new Exception("Station availability");
                int group=Array.FindIndex(menu.Groups.ToArray(),g=>g.Name=="Интерьер");
                if(group<0)throw new Exception("Interior menu missing");
                menu.Select(group);groups.Select(group);RefreshActions();
                if(frame.Walls.Count>0){var other=frame.Stations[1];WalkAndFinish(new JObject{["x"]=other.Approach.X,["y"]=other.Approach.Y});
                    if(!((JArray)Call("available")["result"]).Any(s=>(string)s["id"]==other.Id))throw new Exception("Second zone inaccessible");
                    WalkAndFinish(new JObject{["x"]=station.Approach.X,["y"]=station.Approach.Y});}
                await Capture("12-room-"+kind);
                if(kind=="market"){
                    var roomState=world.DeepClone();
                    while((int)world["phase"]<1)Execute("nextPhase",new JArray());
                    roomWorkers=canvas.RoomOccupantCount;
                    if(roomWorkers<1)throw new Exception("Market occupants missing");
                    await Capture("13-room-market-day");
                    roomWorking=canvas.RoomWorkingCount;
                    if(roomWorking<1)throw new Exception("Market work poses missing");
                    var workFrames=canvas.RoomWorkFrames();canvas.AdvanceDistrictAnimation(.55);
                    if(workFrames.SequenceEqual(canvas.RoomWorkFrames()))throw new Exception("Work frame unchanged");
                    if(!qaHeadless&&GetWindow().Size.X==1280){
                        System.IO.Directory.CreateDirectory(System.IO.Path.Combine(qaDir,"work-motion"));
                        for(int i=0;i<24;i++){canvas.AdvanceDistrictAnimation(1.0/12);await Capture("work-motion/frame-"+i.ToString("D3"));workVideoFrames++;}
                    }
                    var indoorPoint=canvas.FirstResidentPoint();
                    if(indoorPoint==null||!canvas.TryResidentPoint(indoorPoint.Value,out var indoorId))throw new Exception("Indoor resident hitbox");
                    var beforeSelection=world.DeepClone();
                    canvas._GuiInput(new InputEventMouseButton{Position=indoorPoint.Value,ButtonIndex=MouseButton.Left,Pressed=true});
                    if(selectedResident!=indoorId||!residentContext.Visible||!JToken.DeepEquals(world,beforeSelection))throw new Exception("Indoor resident selection");
                    await Capture("14-room-resident");
                    selectedResident="";menu.Select(group);groups.Select(group);RefreshActions();roomInteractionVerified=true;
                    while((int)world["phase"]<3)Execute("nextPhase",new JArray());
                    await Capture("13-room-market-night");
                    roomLightingVerified=true;Call("import",new JArray(roomState.ToString(Formatting.None)));Refresh();
                }
                WalkAndFinish((JObject)layout["exit"].DeepClone());
                Execute("leave",new JArray());
                if(world["hero"]["room"].Type!=JTokenType.Null)throw new Exception("Leave room");
                testedRooms.Add(kind);
            }
            if(testedRooms.Count<3||roomSizes.Select(x=>(string)x).Distinct().Count()<3||partitionedRooms<3)throw new Exception("Insufficient real room coverage");
            Call("import",new JArray(interiorBaseline.ToString(Formatting.None)));Refresh();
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
            if((int)world["version"]!=23||world["governance"]==null||world["regional"]==null||world["delegation"]==null||world["royal"]==null||world["court"]==null||world["families"]==null)throw new Exception("v23 family state lost in battle");
            if(canvas.DisplayMode!=ViewMode.District)throw new Exception("Return render mode");
            await Capture("06-returned");
            var lightingState=world.DeepClone();
            // Actual period changes, not synthetic renderer overlays.
            for(int phase=0;phase<4;phase++){
                int attempts=0;
                while((int)world["phase"]!=phase&&attempts++<4)Execute("nextPhase",new JArray());
                if((int)world["phase"]!=phase)throw new Exception("Lighting phase transition");
                if(canvas.DisplayMode!=ViewMode.District)SetMode(ViewMode.District);
                await Capture("08-light-"+phase);
            }
            Call("import",new JArray(lightingState.ToString(Formatting.None)));Refresh();
            int galleryRoles=0;
            if(!qaHeadless){
                var beforeGallery=world.DeepClone();
                var gallery=canvas.CreateCharacterAuditGallery();
                AddChild(gallery);gallery.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
                gallery.QueueRedraw();
                galleryRoles=gallery.RoleCount;
                if(galleryRoles!=18)throw new Exception("Character gallery incomplete");
                await Capture("15-character-gallery");
                gallery.QueueFree();
                if(!JToken.DeepEquals(world,beforeGallery))throw new Exception("Gallery changed world");
            }
            System.IO.File.WriteAllText(System.IO.Path.Combine(qaDir,"runtime-report.json"),new JObject{["status"]="passed",["engine"]="Godot",["schema"]=world["version"],["ticks"]=ticks,["routeFrames"]=routeFrames,["routePlaybackVerified"]=true,["arrivalFeedbackVerified"]=true,["menuProjectionVerified"]=true,["renderModesVerified"]=true,["districtArtRevision"]=DistrictArt.Revision,["districtArtAssets"]=canvas.DistrictArtCount,["detailedBuildings"]=canvas.DetailedBuildingCount,["uiRevision"]=UiRevision,["hudDataVerified"]=true,["facadeEntranceVerified"]=true,["cameraToggleVerified"]=true,["districtLayoutVerified"]=true,["lightingPhasesVerified"]=true,["residentAnimationVerified"]=true,["movingResidents"]=movingResidents,["commutingResidents"]=commutingResidents,["assignedVendors"]=assignedVendors,["animatedResidentSheets"]=canvas.AnimatedResidentCount,["characterCells"]=canvas.AnimatedResidentCount*52,["characterGalleryRoles"]=galleryRoles,["workVideoFrames"]=workVideoFrames,["smokeSources"]=smokeSources,["marketStalls"]=stalls,["residentPosesVerified"]=true,["marketInteractionVerified"]=true,["residentInteractionVerified"]=true,["interiorArtAssets"]=canvas.InteriorArtCount,["testedRooms"]=testedRooms,["roomSizes"]=roomSizes,["partitionedRooms"]=partitionedRooms,["roomFixtures"]=roomFixtures,["roomWorkers"]=roomWorkers,["roomWorking"]=roomWorking,["roomInteractionVerified"]=roomInteractionVerified,["interiorArtRevision"]=InteriorArt.Revision,["roomLightingVerified"]=roomLightingVerified,["motionFrames"]=motionFrames,["width"]=GetViewportRect().Size.X,["height"]=GetViewportRect().Size.Y,["windowWidth"]=GetWindow().Size.X,["windowHeight"]=GetWindow().Size.Y,["graphical"]=!qaHeadless,["audioAssets"]=cues.Count,["audioEvents"]=cueCount,["fixture"]="prepared legal armed hero"}.ToString());
            GetTree().Quit(0);
        }catch(Exception e){GD.PushError(e.ToString());System.IO.File.WriteAllText(System.IO.Path.Combine(qaDir,"failure.txt"),e.ToString());GetTree().Quit(1);}
    }
}
