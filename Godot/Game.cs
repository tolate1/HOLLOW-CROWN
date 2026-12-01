using Godot;
using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using HollowCrown.Compatibility;

public partial class Game : Control
{
    ChronicleSession session;
    JObject world, menu, battle;
    MapCanvas canvas;
    Label info, message, section;
    VBoxContainer actions;
    OptionButton groups;
    LineEdit seed;
    string mode="map";
    double accumulated;
    bool attack, dodge, qa, attackHeld, dodgeHeld;
    AudioStreamPlayer combatAudio;
    readonly Dictionary<int,AudioStream> cues=new();
    int cueCount;
    double checkpointClock;
    string qaDir;
    bool qaHeadless;
    readonly Queue<Vector2> route=new();
    double walkClock;
    public override void _Ready()
    {
        try {
            var text=Godot.FileAccess.GetFileAsString("res://Content/WorldKernel.txt");
            session=new ChronicleSession(text);
            CreateUi();
            combatAudio=new AudioStreamPlayer{VolumeDb=-9,MaxPolyphony=4};AddChild(combatAudio);
            foreach(int id in new[]{90,125,126,127,190,310,390,540,660}){var sound=GD.Load<AudioStream>("res://Content/LegacyArt/cue"+id+".wav");if(sound!=null)cues[id]=sound;}
            qaDir=OS.GetCmdlineUserArgs().FirstOrDefault(a=>a.StartsWith("--hc-qa="))?.Substring(8);
            qa=qaDir!=null;qaHeadless=OS.GetCmdlineUserArgs().Contains("--hc-headless-qa");
            NewWorld("godot-chronicle-01");
            if(qa) RunQa();
        } catch(Exception e){GD.PushError(e.ToString());GetTree().Quit(1);}
    }
    void CreateUi()
    {
        var root=new VBoxContainer();AddChild(root);root.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);root.AddThemeConstantOverride("separation",0);
        var header=new HBoxContainer();header.CustomMinimumSize=new Vector2(0,58);root.AddChild(header);
        var title=new Label{Text="  HOLLOW CROWN",SizeFlagsHorizontal=SizeFlags.ExpandFill};title.AddThemeFontSizeOverride("font_size",24);header.AddChild(title);
        seed=new LineEdit{Text="godot-chronicle-01",CustomMinimumSize=new Vector2(170,0)};header.AddChild(seed);
        ButtonOn(header,"Новый мир",()=>NewWorld(seed.Text));ButtonOn(header,"Сохранить",Save);ButtonOn(header,"Загрузить",Load);
        var row=new HBoxContainer{SizeFlagsVertical=SizeFlags.ExpandFill};root.AddChild(row);
        var left=new VBoxContainer{SizeFlagsHorizontal=SizeFlags.ExpandFill};row.AddChild(left);
        var nav=new HBoxContainer();left.AddChild(nav);ButtonOn(nav,"Карта мира",()=>SetMode("map"));ButtonOn(nav,"Поселение",()=>SetMode("district"));
        section=new Label{SizeFlagsHorizontal=SizeFlags.ExpandFill};nav.AddChild(section);
        canvas=new MapCanvas{SizeFlagsVertical=SizeFlags.ExpandFill,ClipContents=true,TextureFilter=TextureFilterEnum.Nearest};left.AddChild(canvas);
        canvas.TargetClicked=pt=>{try{if(mode=="district"&&battle==null&&route.Count==0)Execute("walk",new JArray(new JObject{["x"]=(int)pt.X,["y"]=(int)pt.Y}));}catch(Exception e){message.Text=e.Message;}};
        var panel=new VBoxContainer{CustomMinimumSize=new Vector2(330,0)};row.AddChild(panel);
        info=new Label{AutowrapMode=TextServer.AutowrapMode.WordSmart};panel.AddChild(info);
        groups=new OptionButton();panel.AddChild(groups);groups.ItemSelected+=_=>RefreshActions();
        var scroll=new ScrollContainer{SizeFlagsVertical=SizeFlags.ExpandFill,HorizontalScrollMode=ScrollContainer.ScrollMode.Disabled};panel.AddChild(scroll);
        actions=new VBoxContainer{SizeFlagsHorizontal=SizeFlags.ExpandFill};scroll.AddChild(actions);
        message=new Label{AutowrapMode=TextServer.AutowrapMode.WordSmart,CustomMinimumSize=new Vector2(0,38)};root.AddChild(message);
    }
    Button ButtonOn(Node parent,string label,Action call,bool disabled=false)
    {
        var b=new Button{Text=label,Disabled=disabled,FocusMode=FocusModeEnum.None,CustomMinimumSize=new Vector2(0,34)};
        b.Pressed+=()=>{try{call();}catch(Exception e){message.Text=e.Message;GD.PrintErr(e.Message);}};parent.AddChild(b);return b;
    }
    JObject Call(string method,JArray args=null)
    {
        var r=JObject.Parse(session.Command(method,(args??new JArray()).ToString(Formatting.None)));
        if((bool?)r["ok"]!=true)throw new InvalidOperationException((string)r["error"]);return r;
    }
    void NewWorld(string value)
    {
        if(battle!=null||route.Count>0)throw new InvalidOperationException("Сначала завершите действие");
        world=(JObject)Call("generateFamilies",new JArray(value))["world"];seed.Text=value;mode="map";Refresh();message.Text="Новая хроника";
    }
    void SetMode(string value)
    {
        if(battle!=null||route.Count>0)return;mode=value;Refresh();
    }
    string SavePath=>qa?System.IO.Path.Combine(qaDir,"qa-save.json"):ProjectSettings.GlobalizePath("user://chronicle.json");
    void Save()
    {
        if(route.Count>0)throw new InvalidOperationException("Дождитесь окончания пути");
        if(battle!=null)BattleCommand("battleCheckpoint");
        var tmp=SavePath+".tmp";System.IO.File.WriteAllText(tmp,world.ToString(Formatting.None));System.IO.File.Move(tmp,SavePath,true);message.Text="Хроника сохранена";
    }
    void Load()
    {
        if(battle!=null||route.Count>0)throw new InvalidOperationException("Сначала завершите действие");
        world=(JObject)Call("upgradeFamilies",new JArray(System.IO.File.ReadAllText(SavePath)))["world"];mode="map";seed.Text=(string)world["seed"];Refresh();message.Text="Хроника загружена";
    }
    void Refresh()
    {
        var old=groups.ItemCount>0&&groups.Selected>=0?groups.GetItemText(groups.Selected):"";
        menu=(JObject)Call("menu")["result"];
        info.Text=string.Join("\n",menu["summary"].Select(x=>(string)x))+"\nМонеты: "+world["hero"]["gold"];
        groups.Clear();foreach(var p in ((JObject)menu["groups"]).Properties())groups.AddItem(p.Name);
        for(int i=0;i<groups.ItemCount;i++)if(groups.GetItemText(i)==old)groups.Select(i);
        if(groups.Selected<0&&groups.ItemCount>0)groups.Select(0);
        RefreshActions();RefreshCanvas();
    }
    void RefreshCanvas()
    {
        canvas.World=world;canvas.Mode=mode;canvas.Battle=battle;canvas.VisualHero=null;
        if(mode=="district"&&battle==null)
        {
            var h=world["hero"];
            var indoor=h["room"] is JObject;
            canvas.District=(JObject)Call(indoor?"layout":"district",new JArray(indoor?(string)h["room"]["building"]:(string)h["location"]))["result"];
            canvas.Residents=indoor?new JArray():(JArray)Call("residentPositions")["result"];
        }
        section.Text=mode=="map"?"Карта королевств":battle!=null?"Сражение":"Текущее поселение";
        canvas.QueueRedraw();
    }
    void RefreshActions()
    {
        foreach(var c in actions.GetChildren()){actions.RemoveChild(c);c.QueueFree();}
        if(battle!=null)
        {
            ButtonOn(actions,"Удар · Space",()=>attack=true);ButtonOn(actions,"Уклонение · Shift",()=>dodge=true);
            ButtonOn(actions,"Отступить",()=>BattleCommand("battleRetreat"));ButtonOn(actions,"Сохранить бой",()=>BattleCommand("battleCheckpoint"));return;
        }
        if(groups.Selected<0||groups.ItemCount==0)return;
        var list=menu["groups"][groups.GetItemText(groups.Selected)] as JArray;if(list==null)return;
        foreach(var a in list)
        {
            var method=(string)a["method"];var args=(JArray)a["args"];var reason=(string)a["reason"];
            var b=ButtonOn(actions,(string)a["label"],()=>Execute(method,args),!string.IsNullOrEmpty(reason));b.TooltipText=reason??"";
        }
    }
    void Execute(string method,JArray args)
    {
        if(battle!=null||route.Count>0)return;
        var old=(string)world["hero"]["location"];var r=Call(method,args);if(r["world"] is JObject w)world=w;
        if(method=="battleStart")
        {
            battle=(JObject)r["result"];mode="battle";accumulated=checkpointClock=0;attack=dodge=attackHeld=dodgeHeld=false;canvas.HeroMoving=canvas.EnemyMoving=false;RefreshCanvas();RefreshActions();return;
        }
        if(method=="walk"||method=="enter"||method=="leave")mode="district";
        if(old!=(string)world["hero"]["location"])mode="map";
        Refresh();
        if(method=="walk"&&r["result"] is JArray points&&points.Count>0)
        {
            foreach(var p in points)route.Enqueue(MapCanvas.P(p));canvas.VisualHero=route.Peek();walkClock=0;
        }
        message.Text="Действие выполнено";
    }
    void PlayCue(int id)
    {
        if(cues.TryGetValue(id,out var stream)){combatAudio.Stream=stream;combatAudio.Play();cueCount++;}
    }
    void BattleCommand(string method,JArray args=null)
    {
        var before=battle;var r=Call(method,args);if(r["world"] is JObject w)world=w;
        battle=(JObject)r["result"];canvas.Battle=battle;
        if(before!=null){
            canvas.HeroMoving=MapCanvas.P(before["hero"]).DistanceTo(MapCanvas.P(battle["hero"]))>.01f;
            canvas.EnemyMoving=MapCanvas.P(before["enemy"]).DistanceTo(MapCanvas.P(battle["enemy"]))>.01f;
            if((int)battle["hero"]["hp"]<(int)before["hero"]["hp"])PlayCue(90);
            if((int)battle["enemy"]["hp"]<(int)before["enemy"]["hp"])PlayCue(125);
            if((float)battle["attackWind"]>(float)before["attackWind"])PlayCue(190);
            if((float)battle["dodgeTime"]>(float)before["dodgeTime"])PlayCue(310);
        }
        canvas.QueueRedraw();
        if((bool?)r["finished"]==true||(bool?)r["paused"]==true){battle=null;mode="district";Refresh();}
    }
    public override void _Process(double delta)
    {
        if(canvas==null||qa)return;
        try{
            if(route.Count>0){walkClock+=delta;if(walkClock>=.035){walkClock=0;canvas.VisualHero=route.Dequeue();if(route.Count==0)canvas.VisualHero=null;canvas.QueueRedraw();}return;}
            if(battle==null)return;
            bool pressed=Input.IsPhysicalKeyPressed(Key.Space),evade=Input.IsPhysicalKeyPressed(Key.Shift);
            attack|=pressed&&!attackHeld;dodge|=evade&&!dodgeHeld;attackHeld=pressed;dodgeHeld=evade;
            int dx=(Input.IsPhysicalKeyPressed(Key.D)||Input.IsPhysicalKeyPressed(Key.Right)?1:0)-(Input.IsPhysicalKeyPressed(Key.A)||Input.IsPhysicalKeyPressed(Key.Left)?1:0);
            int dy=(Input.IsPhysicalKeyPressed(Key.S)||Input.IsPhysicalKeyPressed(Key.Down)?1:0)-(Input.IsPhysicalKeyPressed(Key.W)||Input.IsPhysicalKeyPressed(Key.Up)?1:0);
            accumulated=Math.Min(.1,accumulated+delta);
            while(accumulated>=.025&&battle!=null){accumulated-=.025;BattleCommand("battleTick",new JArray(.025,dx,dy,attack,dodge));attack=dodge=false;}
            if(battle!=null)info.Text="Здоровье: "+battle["hero"]["hp"]+"\nПротивник: "+battle["enemy"]["hp"]+"/"+battle["enemy"]["max"]+"\nWASD · Space · Shift";
        }catch(Exception e){GD.PushError(e.Message);message.Text=e.Message;}
    }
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
            await Capture("01-world");
            SetMode("district");await Capture("02-district");
            var d=Call("district",new JArray((string)world["hero"]["location"]))["result"];
            var hall=d["buildings"].First(b=>new[]{"hall","elder"}.Contains((string)b["type"]));
            world=(JObject)Call("walk",new JArray(new JObject{["x"]=(int)hall["x"]+28,["y"]=(int)hall["y"]+52}))["world"];
            Refresh();await Capture("03-arrival");
            var day=(int)world["day"];world=(JObject)Call("advance",new JArray(1))["world"];if((int)world["day"]!=day+1)throw new Exception("Day");
            Save();var previous=world.DeepClone();Load();if(!JToken.DeepEquals(world,previous))throw new Exception("Save roundtrip");
            // Prepared combat fixture. Uses original combat engine and actual frame input.
            world["hero"]["legalStatus"]="free";foreach(var c in world["hero"]["knowledge"]["cases"])c["paid"]=true;
            world["hero"]["vitals"]["health"]=100;
            world["hero"]["gear"]["items"]=JArray.Parse("[{\"id\":\"sword\",\"condition\":100,\"quality\":2}]");
            world["hero"]["gear"]["equipped"]=JObject.Parse("{\"weapon\":\"sword\",\"armor\":null,\"shield\":null}");
            world=(JObject)Call("import",new JArray(world.ToString(Formatting.None)))["world"];
            world=(JObject)Call("patrol",new JArray("spar"))["world"];
            Execute("battleStart",new JArray("godot_qa"));await Capture("04-combat");
            int ticks=0;while(battle!=null&&ticks++<1400)
            {
                var h=MapCanvas.P(battle["hero"]);var e=MapCanvas.P(battle["enemy"]);var dxy=e-h;bool hit=dxy.Length()<=22;
                BattleCommand("battleTick",new JArray(.025,hit?0:Math.Sign(dxy.X),hit||Math.Abs(dxy.Y)<=3?0:Math.Sign(dxy.Y),hit,false));
                if(ticks==18&&battle!=null)await Capture("05-combat-motion");
            }
            if(battle!=null||(int)world["hero"]["adventure"]["wins"]!=1||!(bool)world["hero"]["alive"])throw new Exception("Combat outcome");
            if(cues.Count!=9||cueCount==0)throw new Exception("Audio resources/events missing");
            if((int)world["version"]!=23||world["governance"]==null||world["regional"]==null||world["delegation"]==null||world["royal"]==null||world["court"]==null||world["families"]==null)throw new Exception("v23 family state lost in battle");
            await Capture("06-returned");
            System.IO.File.WriteAllText(System.IO.Path.Combine(qaDir,"runtime-report.json"),new JObject{["status"]="passed",["engine"]="Godot",["schema"]=world["version"],["ticks"]=ticks,["width"]=GetViewportRect().Size.X,["height"]=GetViewportRect().Size.Y,["windowWidth"]=GetWindow().Size.X,["windowHeight"]=GetWindow().Size.Y,["graphical"]=!qaHeadless,["audioAssets"]=cues.Count,["audioEvents"]=cueCount,["fixture"]="prepared legal armed hero"}.ToString());
            GetTree().Quit(0);
        }catch(Exception e){GD.PushError(e.ToString());System.IO.File.WriteAllText(System.IO.Path.Combine(qaDir,"failure.txt"),e.ToString());GetTree().Quit(1);}
    }
}
