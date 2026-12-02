using Godot;
using HollowCrown.Client;
using System;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

public partial class Game : Control
{
    Button districtCameraButton;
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
        districtCameraButton=ButtonOn(nav,"Обзор города",()=>{canvas.ToggleDistrictOverview();districtCameraButton.Text=canvas.DistrictOverview?"К герою":"Обзор города";});districtCameraButton.Visible=false;
        canvas=new MapCanvas{SizeFlagsVertical=SizeFlags.ExpandFill,ClipContents=true,TextureFilter=TextureFilterEnum.Nearest};left.AddChild(canvas);
        canvas.TargetClicked=pt=>{try{if(navigation.CanWalk)Execute("walk",new JArray(new JObject{["x"]=(int)pt.X,["y"]=(int)pt.Y}));}catch(Exception e){message.Text=e.Message;}};
        var panel=new VBoxContainer{CustomMinimumSize=new Vector2(330,0)};row.AddChild(panel);
        info=new Label{AutowrapMode=TextServer.AutowrapMode.WordSmart};panel.AddChild(info);
        groups=new OptionButton();panel.AddChild(groups);groups.ItemSelected+=index=>{if(menu.Select((int)index))RefreshActions();};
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
        menu.Replace((JObject)Call("menu")["result"]);
        info.Text=menu.Summary+"\nМонеты: "+world["hero"]["gold"];
        groups.Clear();foreach(var group in menu.Groups)groups.AddItem(group.Name);
        if(menu.SelectedIndex>=0)groups.Select(menu.SelectedIndex);
        RefreshActions();RefreshCanvas();
    }
    void RefreshCanvas()
    {
        if(navigation.Mode==ViewMode.District)
        {
            var h=world["hero"];
            var indoor=h["room"] is JObject;
            var district=(JObject)Call(indoor?"layout":"district",new JArray(indoor?(string)h["room"]["building"]:(string)h["location"]))["result"];
            var residents=indoor?new JArray():(JArray)Call("residentPositions")["result"];
            canvas.ShowDistrict(RenderProjection.District(world,district,residents));
            districtCameraButton.Visible=!indoor;districtCameraButton.Text=canvas.DistrictOverview?"К герою":"Обзор города";
        }
        else if(navigation.Mode==ViewMode.Battle){districtCameraButton.Visible=false;canvas.ShowBattle(RenderProjection.Battle(battle));}
        else{districtCameraButton.Visible=false;canvas.ShowMap(RenderProjection.Map(world));}
        section.Text=navigation.Mode==ViewMode.Map?"Карта королевств":navigation.Mode==ViewMode.Battle?"Сражение":"Текущее поселение";
    }
    void RefreshActions()
    {
        long panel=++actionPanelRevision;
        foreach(var c in actions.GetChildren()){actions.RemoveChild(c);c.QueueFree();}
        if(battle!=null)
        {
            void CurrentBattle(Action action){if(panel==actionPanelRevision&&battle!=null)action();}
            ButtonOn(actions,"Удар · Space",()=>CurrentBattle(combatInput.QueueAttack));ButtonOn(actions,"Уклонение · Shift",()=>CurrentBattle(combatInput.QueueDodge));
            ButtonOn(actions,"Отступить",()=>CurrentBattle(()=>BattleCommand("battleRetreat")));ButtonOn(actions,"Сохранить бой",()=>CurrentBattle(()=>BattleCommand("battleCheckpoint")));return;
        }
        if(menu.Selected==null)return;
        long revision=menu.Revision;
        foreach(var action in menu.Selected.Actions)
        {
            var b=ButtonOn(actions,action.Label,()=>{
                if(panel==actionPanelRevision&&navigation.CanNavigate&&menu.IsCurrent(revision,action))
                    Execute(action.Method,action.CopyArguments());
            },!action.Enabled);b.TooltipText=action.Reason;
        }
    }
}
