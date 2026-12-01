using Godot;
using HollowCrown.Client;
using System;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

public partial class Game : Control
{
    void CreateUi()
    {
        var root=new VBoxContainer();AddChild(root);root.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);root.AddThemeConstantOverride("separation",0);
        var header=new HBoxContainer();header.CustomMinimumSize=new Vector2(0,58);root.AddChild(header);
        var title=new Label{Text="  HOLLOW CROWN",SizeFlagsHorizontal=SizeFlags.ExpandFill};title.AddThemeFontSizeOverride("font_size",24);header.AddChild(title);
        seed=new LineEdit{Text="godot-chronicle-01",CustomMinimumSize=new Vector2(170,0)};header.AddChild(seed);
        ButtonOn(header,"Новый мир",()=>NewWorld(seed.Text));ButtonOn(header,"Сохранить",Save);ButtonOn(header,"Загрузить",Load);
        var row=new HBoxContainer{SizeFlagsVertical=SizeFlags.ExpandFill};root.AddChild(row);
        var left=new VBoxContainer{SizeFlagsHorizontal=SizeFlags.ExpandFill};row.AddChild(left);
        var nav=new HBoxContainer();left.AddChild(nav);ButtonOn(nav,"Карта мира",()=>SetMode(ViewMode.Map));ButtonOn(nav,"Поселение",()=>SetMode(ViewMode.District));
        section=new Label{SizeFlagsHorizontal=SizeFlags.ExpandFill};nav.AddChild(section);
        canvas=new MapCanvas{SizeFlagsVertical=SizeFlags.ExpandFill,ClipContents=true,TextureFilter=TextureFilterEnum.Nearest};left.AddChild(canvas);
        canvas.TargetClicked=pt=>{try{if(navigation.CanWalk)Execute("walk",new JArray(new JObject{["x"]=(int)pt.X,["y"]=(int)pt.Y}));}catch(Exception e){message.Text=e.Message;}};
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
        canvas.World=world;canvas.Mode=navigation.CanvasMode;canvas.Battle=battle;canvas.VisualHero=null;
        if(navigation.Mode==ViewMode.District)
        {
            var h=world["hero"];
            var indoor=h["room"] is JObject;
            canvas.District=(JObject)Call(indoor?"layout":"district",new JArray(indoor?(string)h["room"]["building"]:(string)h["location"]))["result"];
            canvas.Residents=indoor?new JArray():(JArray)Call("residentPositions")["result"];
        }
        section.Text=navigation.Mode==ViewMode.Map?"Карта королевств":navigation.Mode==ViewMode.Battle?"Сражение":"Текущее поселение";
        canvas.QueueRedraw();
    }
    void RefreshActions()
    {
        foreach(var c in actions.GetChildren()){actions.RemoveChild(c);c.QueueFree();}
        if(battle!=null)
        {
            ButtonOn(actions,"Удар · Space",combatInput.QueueAttack);ButtonOn(actions,"Уклонение · Shift",combatInput.QueueDodge);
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
}
