using Godot;
using HollowCrown.Client;
using System;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

public partial class Game : Control
{
    VBoxContainer compactStatus;
    Label dayStatus;
    Button detailsButton,zoomButton;
    readonly ProgressBar[] needs=new ProgressBar[3];
    readonly Label[] needLabels=new Label[3];
    bool showWorldDetails;
    void UpdateDistrictStatus()
    {
        bool local=navigation.Mode==ViewMode.District;
        compactStatus.Visible=local;detailsButton.Visible=local;zoomButton.Visible=local&&world["hero"]["room"] is not JObject;
        info.Visible=!local||showWorldDetails;
        if(!local)return;
        zoomButton.Text=canvas.DistrictDetail?"Обзор":"Приблизить";
        detailsButton.Text=showWorldDetails?"Скрыть сведения":"Сведения о мире";
        var hero=world["hero"];var vitals=hero["vitals"];
        dayStatus.Text=$"День {world["day"]} · {new[]{"Утро","День","Вечер","Ночь"}[Math.Clamp((int)world["phase"],0,3)]}    ·    {hero["gold"]} мон.";
        var names=new[]{"Здоровье","Голод","Усталость"};var keys=new[]{"health","hunger","fatigue"};
        for(int i=0;i<3;i++){int value=(int)vitals[keys[i]];needs[i].Value=i==0?value:100-value;needLabels[i].Text=$"{names[i]}  {value}";}
    }
    void CreateUi()
    {
        var theme=new Theme();
        theme.DefaultFontSize=14;
        StyleBoxFlat Surface(string color,string edge,int radius=3){var s=new StyleBoxFlat{BgColor=new Color(color),BorderColor=new Color(edge),BorderWidthBottom=1,CornerRadiusTopLeft=radius,CornerRadiusTopRight=radius,CornerRadiusBottomLeft=radius,CornerRadiusBottomRight=radius,ContentMarginLeft=10,ContentMarginRight=10,ContentMarginTop=5,ContentMarginBottom=5};return s;}
        foreach(var type in new[]{"Button","OptionButton","LineEdit"}){theme.SetStylebox("normal",type,Surface("302f29","49463b"));theme.SetStylebox("hover",type,Surface("454237","8b7852"));theme.SetStylebox("pressed",type,Surface("554b37","b09a68"));theme.SetStylebox("disabled",type,Surface("272923","34362d"));theme.SetColor("font_color",type,new Color("ded5bf"));theme.SetColor("font_disabled_color",type,new Color("817c6c"));}
        theme.SetColor("font_color","Label",new Color("d9d0ba"));Theme=theme;
        var backdrop=new ColorRect{Color=new Color("242720"),MouseFilter=MouseFilterEnum.Ignore};AddChild(backdrop);backdrop.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        var root=new VBoxContainer();AddChild(root);root.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);root.AddThemeConstantOverride("separation",0);
        var header=new HBoxContainer();header.CustomMinimumSize=new Vector2(0,46);root.AddChild(header);
        var title=new Label{Text="  HOLLOW CROWN",SizeFlagsHorizontal=SizeFlags.ExpandFill};title.AddThemeFontSizeOverride("font_size",21);header.AddChild(title);
        seed=new LineEdit{Text="godot-chronicle-01",CustomMinimumSize=new Vector2(170,0)};header.AddChild(seed);
        ButtonOn(header,"Новый мир",()=>NewWorld(seed.Text));ButtonOn(header,"Сохранить",Save);ButtonOn(header,"Загрузить",Load);
        var row=new HBoxContainer{SizeFlagsVertical=SizeFlags.ExpandFill};root.AddChild(row);row.AddThemeConstantOverride("separation",10);
        var left=new VBoxContainer{SizeFlagsHorizontal=SizeFlags.ExpandFill};row.AddChild(left);
        var nav=new HBoxContainer();left.AddChild(nav);ButtonOn(nav,"Карта мира",()=>SetMode(ViewMode.Map));ButtonOn(nav,"Поселение",()=>SetMode(ViewMode.District));
        section=new Label{SizeFlagsHorizontal=SizeFlags.ExpandFill};nav.AddChild(section);
        zoomButton=ButtonOn(nav,"Приблизить",()=>canvas.SetDistrictDetail(!canvas.DistrictDetail));zoomButton.Hide();
        canvas=new MapCanvas{SizeFlagsVertical=SizeFlags.ExpandFill,ClipContents=true,TextureFilter=TextureFilterEnum.Nearest};left.AddChild(canvas);canvas.DetailChanged=()=>zoomButton.Text=canvas.DistrictDetail?"Обзор":"Приблизить";
        canvas.TargetClicked=pt=>{try{if(navigation.CanWalk)Execute("walk",new JArray(new JObject{["x"]=(int)pt.X,["y"]=(int)pt.Y}));}catch(Exception e){message.Text=e.Message;}};
        var panel=new VBoxContainer{CustomMinimumSize=new Vector2(300,0)};row.AddChild(panel);panel.AddThemeConstantOverride("separation",5);
        compactStatus=new VBoxContainer();compactStatus.AddThemeConstantOverride("separation",4);panel.AddChild(compactStatus);compactStatus.Hide();
        dayStatus=new Label();dayStatus.AddThemeColorOverride("font_color",new Color("c8b487"));compactStatus.AddChild(dayStatus);
        for(int i=0;i<3;i++)
        {
            var rowStatus=new HBoxContainer();compactStatus.AddChild(rowStatus);
            needLabels[i]=new Label{CustomMinimumSize=new Vector2(116,0)};rowStatus.AddChild(needLabels[i]);
            needs[i]=new ProgressBar{MinValue=0,MaxValue=100,ShowPercentage=false,CustomMinimumSize=new Vector2(0,7),SizeFlagsHorizontal=SizeFlags.ExpandFill,SizeFlagsVertical=SizeFlags.ShrinkCenter};
            needs[i].AddThemeStyleboxOverride("background",Surface("353830","353830",2));
            needs[i].AddThemeStyleboxOverride("fill",Surface(new[]{"889467","b39b67","8d8a76"}[i],"4a4b3b",2));rowStatus.AddChild(needs[i]);
        }
        detailsButton=ButtonOn(panel,"Сведения о мире",()=>{showWorldDetails=!showWorldDetails;UpdateDistrictStatus();});detailsButton.Hide();
        info=new Label{AutowrapMode=TextServer.AutowrapMode.WordSmart};panel.AddChild(info);
        groups=new OptionButton();panel.AddChild(groups);groups.ItemSelected+=index=>{if(menu.Select((int)index))RefreshActions();};
        var scroll=new ScrollContainer{SizeFlagsVertical=SizeFlags.ExpandFill,HorizontalScrollMode=ScrollContainer.ScrollMode.Disabled};panel.AddChild(scroll);
        actions=new VBoxContainer{SizeFlagsHorizontal=SizeFlags.ExpandFill};scroll.AddChild(actions);
        message=new Label{AutowrapMode=TextServer.AutowrapMode.WordSmart,CustomMinimumSize=new Vector2(0,38)};root.AddChild(message);
    }
    Button ButtonOn(Node parent,string label,Action call,bool disabled=false)
    {
        var b=new Button{Text=label,Disabled=disabled,FocusMode=FocusModeEnum.None,CustomMinimumSize=new Vector2(0,30)};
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
        }
        else if(navigation.Mode==ViewMode.Battle)canvas.ShowBattle(RenderProjection.Battle(battle));
        else canvas.ShowMap(RenderProjection.Map(world));
        UpdateDistrictStatus();
        section.Text=navigation.Mode==ViewMode.Map?"Карта королевств":navigation.Mode==ViewMode.Battle?"Сражение":(string)world["settlements"].First(s=>(string)s["id"]==(string)world["hero"]["location"])["name"];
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
