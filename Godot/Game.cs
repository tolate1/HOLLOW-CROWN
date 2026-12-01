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

}
