using Godot;
using HollowCrown.Client;
using System;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

public partial class Game : Control
{
    Button districtCameraButton,mapButton,townButton,detailsButton;
    ScrollContainer detailsScroll;
    Label detailsText;
    bool detailsExpanded;
    Label chronicleTime,chronicleGold,locationName,locationDetail,conditionLabel,actionHeading,healthValue,hungerValue,fatigueValue;
    ProgressBar healthBar,hungerBar,fatigueBar;
    VBoxContainer vitalRows;
    Control sideRail;
    const string UiRevision="chronicle-ui-03";
    JArray residentCards=new();
    string selectedResident="";
    Label residentContext;
    Button clearResident;
    JObject marketState;
    Label marketContext;
    string marketCategory="";
    static Label Caption(string text,int font=12,string color="a5a491")
    {
        var label=new Label{Text=text};label.AddThemeFontSizeOverride("font_size",font);label.AddThemeColorOverride("font_color",ChronicleTheme.C(color));return label;
    }
    static VBoxContainer CardIn(Node parent,string background="252b25")
    {
        var card=new PanelContainer();card.AddThemeStyleboxOverride("panel",ChronicleTheme.Surface(background,"42493c",6,10));parent.AddChild(card);
        var stack=new VBoxContainer();stack.AddThemeConstantOverride("separation",6);card.AddChild(stack);return stack;
    }
    static HBoxContainer Line(Node parent,int gap=8)
    {
        var row=new HBoxContainer();row.AddThemeConstantOverride("separation",gap);parent.AddChild(row);return row;
    }
    static (ProgressBar Bar,Label Value) Vital(VBoxContainer parent,string name,string color)
    {
        var line=Line(parent);var label=Caption(name,13,"c8c3ad");label.SizeFlagsHorizontal=SizeFlags.ExpandFill;line.AddChild(label);
        var number=Caption("0",13,"e2d5b9");line.AddChild(number);
        var bar=new ProgressBar{MinValue=0,MaxValue=100,ShowPercentage=false,CustomMinimumSize=new Vector2(0,7)};
        bar.AddThemeStyleboxOverride("fill",ChronicleTheme.Surface(color,color,3,0));parent.AddChild(bar);return(bar,number);
    }
    void CreateUi()
    {
        Theme=ChronicleTheme.Create();
        var bg=new ColorRect{Color=ChronicleTheme.C("191f1b"),MouseFilter=MouseFilterEnum.Ignore};AddChild(bg);bg.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        var margin=new MarginContainer();AddChild(margin);margin.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        foreach(var edge in new[]{"left","right","top","bottom"})margin.AddThemeConstantOverride("margin_"+edge,10);
        var root=new VBoxContainer();root.AddThemeConstantOverride("separation",8);margin.AddChild(root);
        var headerCard=CardIn(root,"242a24");var header=Line(headerCard,10);
        var identity=new VBoxContainer{SizeFlagsHorizontal=SizeFlags.ExpandFill};identity.AddThemeConstantOverride("separation",0);header.AddChild(identity);
        identity.AddChild(Caption("HOLLOW CROWN",22,"e7d6ad"));identity.AddChild(Caption("ХРОНИКА КОРОЛЕВСТВ",10,"989783"));
        chronicleTime=Caption("",15,"d6cfba");header.AddChild(chronicleTime);
        chronicleGold=Caption("",17,"d5b779");header.AddChild(chronicleGold);
        seed=new LineEdit{Text="godot-chronicle-01",PlaceholderText="Ключ мира",CustomMinimumSize=new Vector2(148,0),TooltipText="Ключ процедурного мира"};header.AddChild(seed);
        ButtonOn(header,"Новый мир",()=>NewWorld(seed.Text));ButtonOn(header,"Сохранить",Save);ButtonOn(header,"Загрузить",Load);
        var row=new HBoxContainer{SizeFlagsVertical=SizeFlags.ExpandFill};row.AddThemeConstantOverride("separation",8);root.AddChild(row);
        var left=new VBoxContainer{SizeFlagsHorizontal=SizeFlags.ExpandFill};left.AddThemeConstantOverride("separation",6);row.AddChild(left);
        var nav=Line(left,6);
        mapButton=ButtonOn(nav,"Карта мира",()=>SetMode(ViewMode.Map));townButton=ButtonOn(nav,"Поселение",()=>SetMode(ViewMode.District));
        section=Caption("",13,"aaa894");section.SizeFlagsHorizontal=SizeFlags.ExpandFill;section.HorizontalAlignment=HorizontalAlignment.Right;nav.AddChild(section);
        districtCameraButton=ButtonOn(nav,"Обзор города",()=>{canvas.ToggleDistrictOverview();districtCameraButton.Text=canvas.DistrictOverview?"К герою":"Обзор города";});districtCameraButton.Visible=false;
        var viewport=new PanelContainer{SizeFlagsVertical=SizeFlags.ExpandFill};viewport.AddThemeStyleboxOverride("panel",ChronicleTheme.Surface("191f1b","4c5141",2,1));left.AddChild(viewport);
        canvas=new MapCanvas{SizeFlagsVertical=SizeFlags.ExpandFill,ClipContents=true,TextureFilter=TextureFilterEnum.Nearest};viewport.AddChild(canvas);
        canvas.TargetClicked=pt=>{try{if(navigation.CanWalk)Execute("walk",new JArray(new JObject{["x"]=(int)pt.X,["y"]=(int)pt.Y}));}catch(Exception e){message.Text=e.Message;}};
        canvas.MarketClicked=OpenMarket;canvas.ResidentClicked=OpenResident;
        var panel=new VBoxContainer{CustomMinimumSize=new Vector2(320,0)};sideRail=panel;panel.AddThemeConstantOverride("separation",8);row.AddChild(panel);
        var place=CardIn(panel);place.AddChild(Caption("ТЕКУЩЕЕ МЕСТО",11));
        locationName=Caption("",20,"e2d3b1");locationName.AutowrapMode=TextServer.AutowrapMode.WordSmart;place.AddChild(locationName);
        locationDetail=Caption("",12);locationDetail.AutowrapMode=TextServer.AutowrapMode.WordSmart;place.AddChild(locationDetail);
        var status=CardIn(panel);status.AddChild(Caption("СОСТОЯНИЕ ГЕРОЯ",11));
        vitalRows=new VBoxContainer();vitalRows.AddThemeConstantOverride("separation",3);status.AddChild(vitalRows);
        (healthBar,healthValue)=Vital(vitalRows,"Здоровье","78966e");
        (hungerBar,hungerValue)=Vital(vitalRows,"Голод","b79c62");
        (fatigueBar,fatigueValue)=Vital(vitalRows,"Усталость","a67b60");
        info=Caption("",12);info.AutowrapMode=TextServer.AutowrapMode.WordSmart;status.AddChild(info);
        conditionLabel=Caption("",13,"d6aa77");conditionLabel.AutowrapMode=TextServer.AutowrapMode.WordSmart;status.AddChild(conditionLabel);
        detailsButton=ButtonOn(status,"Власть и хроника",()=>{detailsExpanded=!detailsExpanded;RefreshHudDetails();});
        detailsScroll=new ScrollContainer{CustomMinimumSize=new Vector2(0,100),HorizontalScrollMode=ScrollContainer.ScrollMode.Disabled};
        status.AddChild(detailsScroll);
        detailsText=Caption("",12);detailsText.AutowrapMode=TextServer.AutowrapMode.WordSmart;detailsText.SizeFlagsHorizontal=SizeFlags.ExpandFill;detailsScroll.AddChild(detailsText);
        actionHeading=Caption("ДЕЙСТВИЯ",11);panel.AddChild(actionHeading);
        groups=new OptionButton{CustomMinimumSize=new Vector2(0,36)};panel.AddChild(groups);groups.ItemSelected+=index=>{if(menu.Select((int)index))RefreshActions();};
        marketContext=Caption("",12,"c5bc9f");marketContext.AutowrapMode=TextServer.AutowrapMode.WordSmart;marketContext.Visible=false;panel.AddChild(marketContext);
        residentContext=Caption("",13,"ded2b5");residentContext.AutowrapMode=TextServer.AutowrapMode.WordSmart;residentContext.Visible=false;panel.AddChild(residentContext);
        clearResident=ButtonOn(panel,"Все жители",()=>{selectedResident="";RefreshActions();});clearResident.Visible=false;
        var scroll=new ScrollContainer{SizeFlagsVertical=SizeFlags.ExpandFill,HorizontalScrollMode=ScrollContainer.ScrollMode.Disabled};panel.AddChild(scroll);
        actions=new VBoxContainer{SizeFlagsHorizontal=SizeFlags.ExpandFill};actions.AddThemeConstantOverride("separation",5);scroll.AddChild(actions);
        var footer=CardIn(root,"202620");message=Caption("",13,"c5c0aa");message.AutowrapMode=TextServer.AutowrapMode.WordSmart;message.CustomMinimumSize=new Vector2(0,20);footer.AddChild(message);
    }
    void RefreshHud()
    {
        var h=ChronicleHud.Project(world);
        chronicleTime.Text="День "+h.Day+"  /  "+h.Period;chronicleGold.Text=h.Gold+" мон.";
        locationName.Text=h.Location;locationDetail.Text=h.Realm+"\nЖители "+h.Population+"   ·   Казна "+h.Treasury+"\nБеспорядки "+h.Unrest+"%";
        healthBar.Value=h.Health;healthValue.Text=h.Health+"/100";
        hungerBar.Value=h.Hunger;hungerValue.Text=h.Hunger+"%";
        fatigueBar.Value=h.Fatigue;fatigueValue.Text=h.Fatigue+"%";
        info.Text="Репутация "+h.Reputation+"   ·   Влияние "+h.Influence;
        conditionLabel.Text=h.Condition;conditionLabel.Visible=h.Condition.Length>0;
        vitalRows.Visible=battle==null;groups.Visible=battle==null;
        RefreshHudDetails();
        if(battle!=null)RefreshBattleHud();
    }
    void RefreshHudDetails()
    {
        // Preserve every extra line of the kernel summary (politics, family, imprisonment, encounters).
        detailsText.Text=string.Join("\n",menu.Summary.Split('\n').Skip(4));
        detailsButton.Visible=battle==null&&!string.IsNullOrWhiteSpace(detailsText.Text);
        detailsButton.Text=detailsExpanded?"Скрыть подробности":"Власть и хроника";
        detailsScroll.Visible=detailsButton.Visible&&detailsExpanded;
    }
    void RefreshBattleHud()
    {
        vitalRows.Visible=false;groups.Visible=false;detailsButton.Visible=false;detailsScroll.Visible=false;
        info.Text="Здоровье "+battle["hero"]["hp"]+"   ·   Враг "+battle["enemy"]["hp"]+"/"+battle["enemy"]["max"]+"\nWASD · Space · Shift";
        conditionLabel.Text="Сражение";conditionLabel.Visible=true;
    }
    Button ButtonOn(Node parent,string label,Action call,bool disabled=false)
    {
        var b=new Button{Text=label,Disabled=disabled,FocusMode=FocusModeEnum.None,CustomMinimumSize=new Vector2(0,36)};
        b.Pressed+=()=>{try{call();}catch(Exception e){message.Text=e.Message;GD.PrintErr(e.Message);}};parent.AddChild(b);return b;
    }
    void Refresh()
    {
        var payload=(JObject)Call("menu")["result"];
        menu.Replace(payload);marketState=payload["market"] as JObject;residentCards=payload["residentCards"] as JArray??new JArray();
        if(!residentCards.Any(r=>(string)r["id"]==selectedResident))selectedResident="";
        RefreshHud();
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
            var residents=(JArray)Call("residentPositions")["result"];
            canvas.ShowDistrict(RenderProjection.District(world,district,residents));
            districtCameraButton.Visible=!indoor;districtCameraButton.Text=canvas.DistrictOverview?"К герою":"Обзор города";
        }
        else if(navigation.Mode==ViewMode.Battle){districtCameraButton.Visible=false;canvas.ShowBattle(RenderProjection.Battle(battle));}
        else{districtCameraButton.Visible=false;canvas.ShowMap(RenderProjection.Map(world));}
        section.Text=navigation.Mode==ViewMode.Map?"Карта королевств":navigation.Mode==ViewMode.Battle?"Сражение":world["hero"]["room"] is JObject?"Интерьер · "+(string)Call("layout",new JArray((string)world["hero"]["room"]["building"]))["result"]["label"]:"Текущее поселение";
        var battleMode=navigation.Mode==ViewMode.Battle;
        mapButton.Disabled=battleMode;townButton.Disabled=battleMode;
        mapButton.Modulate= navigation.Mode==ViewMode.Map?ChronicleTheme.C("f4d8a1"):Colors.White;
        townButton.Modulate= navigation.Mode==ViewMode.District?ChronicleTheme.C("f4d8a1"):Colors.White;
        if(battleMode)RefreshBattleHud();
    }
    bool OpenMarket(string kind)
    {
        if(!navigation.CanWalk||marketState==null)return false;
        int index=Array.FindIndex(menu.Groups.ToArray(),g=>g.Name=="Рынок");
        if(index<0)return false;
        marketCategory=kind=="stall_food"?"food":kind=="stall_cloth"?"materials":"goods";
        menu.Select(index);groups.Select(index);RefreshActions();
        message.Text=(int)marketState["phase"]==3?"Ряды закрыты · общий рынок поселения":"Торговый ряд · общий рынок поселения";
        return true;
    }
    void RefreshMarketContext()
    {
        marketContext.Visible=battle==null&&menu.Selected?.Name=="Рынок"&&marketState!=null;
        if(!marketContext.Visible)return;
        var vendors=(JArray)marketState["vendors"];
        var category=marketCategory=="food"?"Продовольствие":marketCategory=="materials"?"Материалы":marketCategory=="goods"?"Инструменты":"Все товары";
        string names=string.Join(", ",vendors.Take(2).Select(v=>(string)v["name"]));
        if(vendors.Count>2)names+=" +"+(vendors.Count-2);
        marketContext.Text=category+" · общие запасы\n"+(vendors.Count>0?"На рынке: "+names:"Нет работников рынка по расписанию");
    }
    bool OpenResident(string id)
    {
        if(!navigation.CanWalk||!residentCards.Any(r=>(string)r["id"]==id))return false;
        int index=Array.FindIndex(menu.Groups.ToArray(),g=>g.Name=="Жители");
        if(index<0)return false;
        selectedResident=id;menu.Select(index);groups.Select(index);RefreshActions();message.Text="Выбран житель: "+(string)residentCards.First(r=>(string)r["id"]==id)["name"];return true;
    }
    bool IsResidentAction(MenuAction action)
    {
        var args=action.CopyArguments();
        return action.Method=="hire"?args.Count>1&&(string)args[1]==selectedResident:args.Count>0&&(string)args[0]==selectedResident;
    }
    void RefreshResidentContext()
    {
        var r=residentCards.FirstOrDefault(r=>(string)r["id"]==selectedResident);
        residentContext.Visible=battle==null&&menu.Selected?.Name=="Жители"&&r!=null;
        clearResident.Visible=residentContext.Visible;
        canvas.SelectedResidentId=residentContext.Visible?selectedResident:"";canvas.QueueRedraw();
        if(!residentContext.Visible)return;
        residentContext.Text=(string)r["name"]+" · "+(string)r["job"]+"\nОпыт "+r["skill"]+" · Доверие "+r["relation"]+"\nГолод "+r["hunger"]+"%";
    }
    void RefreshActions()
    {
        RefreshMarketContext();RefreshResidentContext();
        long panel=++actionPanelRevision;
        foreach(var c in actions.GetChildren()){actions.RemoveChild(c);c.QueueFree();}
        if(battle!=null)
        {
            actionHeading.Text="СРАЖЕНИЕ";
            void CurrentBattle(Action action){if(panel==actionPanelRevision&&battle!=null)action();}
            ButtonOn(actions,"Удар · Space",()=>CurrentBattle(combatInput.QueueAttack));ButtonOn(actions,"Уклонение · Shift",()=>CurrentBattle(combatInput.QueueDodge));
            ButtonOn(actions,"Отступить",()=>CurrentBattle(()=>BattleCommand("battleRetreat")));ButtonOn(actions,"Сохранить бой",()=>CurrentBattle(()=>BattleCommand("battleCheckpoint")));return;
        }
        if(menu.Selected==null){actionHeading.Text="НЕТ ДОСТУПНЫХ ДЕЙСТВИЙ";return;}
        actionHeading.Text=menu.Selected.Name.ToUpperInvariant()+"  ·  "+menu.Selected.Actions.Count(a=>a.Enabled)+"/"+menu.Selected.Actions.Count;
        long revision=menu.Revision;
        var entries=menu.Selected.Actions.AsEnumerable();
        if(menu.Selected.Name=="Рынок"&&marketState!=null&&marketCategory.Length>0){
            var preferred=((JArray)marketState["goods"]).Where(g=>(string)g["category"]==marketCategory).Select(g=>(string)g["id"]).ToHashSet();
            entries=entries.OrderBy(action=>preferred.Contains((string)action.CopyArguments()[0])?0:1);
        }
        if(residentContext.Visible){entries=entries.Where(IsResidentAction);actionHeading.Text="ДЕЙСТВИЯ ЖИТЕЛЯ";}
        foreach(var action in entries)
        {
            var b=ButtonOn(actions,action.Label,()=>{
                if(panel==actionPanelRevision&&navigation.CanNavigate&&menu.IsCurrent(revision,action))
                    Execute(action.Method,action.CopyArguments());
            },!action.Enabled);b.TooltipText=action.Enabled?action.Label:action.Label+"\n"+action.Reason;b.Alignment=HorizontalAlignment.Left;b.TextOverrunBehavior=TextServer.OverrunBehavior.TrimEllipsis;
        }
    }
}
