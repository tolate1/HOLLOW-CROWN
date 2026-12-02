using Godot;
using HollowCrown.Client;
using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

public partial class Game : Control
{
    SessionNode session;
    JObject world, battle;
    readonly MenuPresentation menu=new();
    long actionPanelRevision;
    MapCanvas canvas;
    Label info, message, section;
    VBoxContainer actions;
    OptionButton groups;
    LineEdit seed;
    readonly NavigationState<Vector2> navigation=new();
    readonly CombatInputBuffer combatInput=new();
    bool qa;
    AudioStreamPlayer combatAudio;
    readonly Dictionary<int,AudioStream> cues=new();
    int cueCount;
    double checkpointClock;
    string qaDir;
    bool qaHeadless;
    public override void _Ready()
    {
        try {
            var text=Godot.FileAccess.GetFileAsString("res://Content/WorldKernel.txt");
            session=GetNode<SessionNode>("Session");
            session.Initialize(text);
            CreateUi();
            session.StateChanged+=_=>world=session.ReadWorld();
            session.CommandRejected+=(_,reason)=>message.Text=reason;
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
        return session.Execute(method,args);
    }
    static Vector2 WorldPoint(JToken token)
    {
        var point=RenderProjection.Point(token);return new Vector2(point.X,point.Y);
    }
    void NewWorld(string value)
    {
        if(!navigation.CanNavigate)throw new InvalidOperationException("Сначала завершите действие");
        Call("generateFamilies",new JArray(value,5));seed.Text=value;navigation.TrySetMode(ViewMode.Map);Refresh();message.Text="Новая хроника";
    }
    void SetMode(ViewMode value)
    {
        if(navigation.TrySetMode(value))Refresh();
    }
    string SavePath=>qa?System.IO.Path.Combine(qaDir,"qa-save.json"):ProjectSettings.GlobalizePath("user://chronicle.json");
    void Save()
    {
        if(!navigation.CanSave)throw new InvalidOperationException("Дождитесь окончания пути");
        if(battle!=null)BattleCommand("battleCheckpoint");
        session.Save(SavePath);message.Text="Хроника сохранена";
    }
    void Load()
    {
        if(!navigation.CanNavigate)throw new InvalidOperationException("Сначала завершите действие");
        session.Load(SavePath);navigation.TrySetMode(ViewMode.Map);seed.Text=(string)world["seed"];Refresh();message.Text="Хроника загружена";
    }
    void Execute(string method,JArray args)
    {
        if(!navigation.CanNavigate)return;
        var old=(string)world["hero"]["location"];var r=Call(method,args);
        if(method=="battleStart")
        {
            battle=(JObject)r["result"];navigation.BeginBattle();checkpointClock=0;combatInput.Reset();RefreshCanvas();RefreshActions();return;
        }
        navigation.OnAction(method,old!=(string)world["hero"]["location"]);
        Refresh();
        if(method=="walk"&&r["result"] is JArray points&&points.Count>0)
        {
            if(navigation.StartRoute(points.Select(WorldPoint),out var first))canvas.SetRoutePoint(first);
        }
        message.Text="Действие выполнено";
    }

}
