# NEBULA 星云 6.2

本地体验版 · Windows 管理端与 Android 手机通过同一个可信 Wi-Fi 联动。无需 USB、开发者选项、云服务器或命令窗口。会员、订单、礼品均为演示，不会扣款或发货。

## 先选对文件

| 想做什么 | 下载或打开 |
| --- | --- |
| 在电脑上接收手机反馈 | **[Windows 联动管理端](https://raw.githubusercontent.com/xiaojinpeng060813/xingyun6.1/main/6.2/Nebula-Studio-Windows-6.2.zip)**，含启动器、运行环境、管理页面、后端、用户端和初始内容 |
| 在手机上试触感、蓝牙音频、扫码 | **[Android APK](https://raw.githubusercontent.com/xiaojinpeng060813/xingyun6.1/main/6.2/Nebula-V6.2.apk)**，Android 8 以上，建议更新系统 WebView |
| 只向项目经理演示后台 | **[离线演示管理端](https://raw.githubusercontent.com/xiaojinpeng060813/xingyun6.1/main/6.2/Nebula-Studio-6.2.html)**，浏览器直接打开，显示模拟数据，不能接收手机反馈 |
| 单独浏览用户界面 | **[用户端 HTML](https://raw.githubusercontent.com/xiaojinpeng060813/xingyun6.1/main/6.2/Nebula-V6.2.html)**，本机存档，下载后用 Chrome 或 Edge 打开 |
| 继续开发 | **[完整源代码](https://raw.githubusercontent.com/xiaojinpeng060813/xingyun6.1/main/6.2/Nebula-V6.2-Source.zip)**，含原始底稿、构建脚本、Android、双管理端、后端和测试 |

若浏览器直接显示代码，请右键链接选「链接另存为」。下载异常时检查文件大小和 SHA256SUMS.txt。下载到几 KB 或打开出现 503 时请重新下载。电脑和手机只做无线联动时，下载前两项即可。

## 6.2 体验重点

- **能量水晶**　填写资料后，完成或跳过人格测试进入三选一。可拖动看侧面和双面星座，松手后自动回正。确认后保存在本机档案。在「我的 → 五行与能量勋章」中可重新选择这三款。管理端可浏览全部十款、改名、控制上架。若某款下架，用户的候选位会被替补。
- **下拉状态栏**　四个主页面顶部的短线支持下拉或单击。点左侧 NEBULA 主动锁屏，右边依次为时间、Wi-Fi 和电池。安卓点 Wi-Fi 打开系统网络面板，由系统处理密码。网页提供明确标注的模拟连接。切换星空时段用首页水晶右下角的太阳。音量用设备按键。
- **功能与音乐**　答案之书和塔罗牌在各自右上角查看最近 30 天的记录，关闭逐级返回。静心只累计月度时长，旧的分次记录会先汇总。播放页与音乐库提供带「换肤」文字的调色盘入口。网页与 APK 使用同一套沙沙声。
- **能量任务**　免费与会员每天各 6 项。4 项匹配主辅五行，另 2 项增加场景变化。年龄按 13 岁以下、13–17、18–59、60 岁及以上筛选，结合人格偏好及近期出现过的动作。生日未知时限用通用年龄项。没有天气依赖。完成后移到末尾、弱化，保留奖励。
- **内容编辑**　在管理端「内容管理 → 每日任务」按编号、词语或年龄查找，点开编辑中英文和适用条件，保存草稿，再发布。已完成任务保留。大规模改动请随新版本发布。任务库按 49 个主题分别编写场景和动作，排除不适配组合，编译成 10,040 条可独立编辑的双语记录。模板与筛选表位于源码 src/rituals 和 src/rituals.py。内容经抽查和自动化测试，未逐条人工审校。
- **礼品**　按同一方案连续达标，每个达标周期产生一份独立的模拟礼品资格，可在「订阅礼遇」申请。切换方案或中断连续期后重新累计。不会实际扣款、续费、发货。

| 模拟方案 | 价格 | 每次增加 | 定制礼品资格 |
| --- | --- | --- | --- |
| 月度 Monthly | $12 | 30 天 | 每连续 6 期，价值 $50 |
| 半年度 6 months | $59 | 180 天 | 每订阅 1 期，价值 $59 |
| 年度 Annual | $99 | 365 天 | 每订阅 1 期，价值 $79 |

## 从 6.1 迁移

1. 使用 6.1 管理端的「停止本机服务」，备份整个旧目录。把 6.2 压缩包完整解压到新文件夹，保留旧目录。
2. 若要沿用数据，在第一次启动新版前，将旧版的整个 backend/state 复制到新版 backend 下。升级只在新版副本操作。继续使用原密码，登录后核对资料。未复制时会初始化独立数据库。旧季度订单与原有效期保留，新的订单使用半年方案。旧库已有的 146 条旧任务和自定义内容会保留，因此迁移后的总数可能高于新安装。
3. 安装新版 APK 后检查设备绑定，必要时重新扫码。安装包与该仓库原 6.1 的应用标识相同。本地网页存储由浏览器和文件位置决定，移动 HTML 不保证继承旧存档。

## 第一次连接，按顺序操作

1. **电脑**　Windows 10/11 x64 先右键 ZIP，选择「全部解压」，放在有写入权限的固定文件夹。打开解压后的 Nebula-Studio 文件夹，双击 **Nebula-Studio.exe**。不要单独拿出 EXE。若防火墙询问，仅在可信的专用网络允许包内 pythonw.exe。
2. **管理密码**　浏览器自动打开，管理员名为 **admin**。第一次自己设置至少 10 位的密码，输入两次。忘记时重新双击同一份启动器，在登录页选择「重置管理员密码」。已经登录时先退出管理账号。此版本没有通用初始管理密码。
3. **电脑出码**　左侧「设备管理」→「连接设备」。确认电脑和手机连同一 Wi-Fi。电脑有多个网卡时选正在用的无线网卡 IPv4。二维码 3 分钟内一次有效，换码后旧码立即失效。
4. **手机扫码**　安装并打开 APK。初次先点激活，在登录页点击「连接管理端」。已进首页则点「我的」→「设置与管理」→「设备与绑定」→「连接管理端」。扫描电脑二维码。相机只用于本地识别配对信息。若不方便扫码，按电脑显示手动输入 IP、16 位证书校验码和 8 位一次性配对码。不要输入管理密码。
5. **注册普通账号**　连接后点「登录或注册」。初次注册一个普通测试账号，账号密码为 4–8 位数字。可再单独设置锁屏密码。原来的本机档案和本次联动账号分开保存。游客、内置演示账号与本机独立 HTML 只存本机内容。
6. **试发反馈**　手机「我的」→「用户反馈」，写一条容易辨认的消息，点「提交反馈」。电脑打开「用户反馈」，收到后点回复并保存。手机停在反馈页即可看到回复。若正在编辑草稿，系统会先保留输入，退出再进可看最新回复。
7. **结束**　关浏览器只会关闭页面。要停止服务，在电脑管理端「系统与版本」点「停止本机服务」。以后双击同一启动器恢复。测试结束可在「设备管理」→「详情」解除无线配对。

**只有电脑也能演示联动。** 通过联动管理端右上角「用户端」进入 [同机网页](http://127.0.0.1:8768/app)，注册普通账号，两个窗口即可互发反馈。系统触感、实际媒体路由及扫码需要手机 APK。

## 怎样试振动和声音

1. 打开 **我的 → 设置与管理 → 把玩振动**。选「适中」，再点「试一试振动」。在安卓安装包里能看到系统报告的振动器、授权、振幅能力和触感状态。
2. 握住手机机身，分别试 A 标准单次 240 毫秒、B 触摸三次渐弱、C 系统长按。试振使用固定参数。D 模拟连续拖动，使用上面选定的方式与强度。选择最舒服的一种，关闭弹窗后继续盘动水晶。系统按键模式的力度由安卓控制。
3. 切到「关闭」，再点试振和拖动，确认没有反馈。切回「适中」或「强烈」对比。支持振幅控制的手机同时调节幅度与时长，其他机型使用时长。网页版依赖浏览器是否支持振动。
4. **系统接收请求无法证明马达真的振动。** vivo 上若 A、B、C 都无感，检查「声音与振动」的触感开关、系统强度、勿扰和省电模式，并用系统键盘触感做对照。连接蓝牙耳机时试振感受的是手机机身。硬件与系统策略可能限制反馈。

- 打开把玩沙沙声，取消应用静音，调高应用音量和手机的媒体音量，点「试听沙沙声」。先外放，再连接耳机重试。请在蓝牙设置中开启该耳机的媒体音频，确认音乐能从耳机播放。系统音频输出设备由 Android 决定。
- 切到后台时页面立即被勋章遮住。已解锁的同一账号在离开后 **两分钟内双击勋章**，免输锁屏密码并回到原页面。满两分钟、主动锁屏或应用重启后，已设置密码的用户需要重新验证。未设锁屏密码时双击直接进入。主动退出账号仍须重新登录。
- 锁屏键盘左下角「清空」删除全部已输入数字，右下角箭头只删一位。出生日期支持上下滑动、轻点、鼠标拖动和方向键。选定后轻振一次，可在设置里关闭振动。

## 连接有问题时

| 现象 | 处理 |
| --- | --- |
| 没有弹出浏览器 | 确认已完整解压，Windows 已设置默认浏览器，再双击启动器。设置过密码后可直接访问 [本机管理端](http://127.0.0.1:8768/)。首次设置和重置请通过启动器打开 |
| 没有二维码或无法配对 | 使用相同的私人 Wi-Fi，避开访客网络、客户端隔离、VPN 或虚拟网卡。重新选电脑地址并换码。防火墙仅为专用网络开放 TCP 8767，不要把端口转发到公网 |
| 证书不匹配、电脑换了 IP | 确认扫描的是本人电脑上新生成的码，校准手机与电脑日期时间，重新配对。更换电脑或重新创建数据目录后证书会改变 |
| 提交后后台看不到 | 确认管理页面地址为 127.0.0.1:8768，手机为联动普通账号，按钮显示「提交反馈」。若显示「保存在本机」，请先配对并登录普通账号。恢复网络后在「设备与绑定」可点「立即同步」 |
| 同一个账号已绑定两台 | 管理端从旧设备的详情页解绑，再在新设备登录 |
| 安装提示签名冲突 | 先保护旧档案，核对旧包来源。此 APK 为预览签名，勿直接卸载含重要数据的旧包 |

## 联动范围和数据

- 管理页面仅监听本机 127.0.0.1 的 8768 端口。手机 API 使用 8767 和 TLS，仅接受本机与私网 IPv4。扫码使用完整证书指纹，手动输入校验前 16 位，首次连接后固定完整指纹。服务端验证一次性码及设备凭据，再验证用户会话。每个账号最多两台设备。
- 前台通过长轮询接收变更，写入时立即唤醒，闲置时约 14 秒续接。用户反馈、管理回复、设备状态、会员、订单、礼品、任务完成位置、守护成长、运营规则、内容发布及公告参与联动。设备最近在线为估计值。网络中断时，新反馈和任务暂存在设备，守护数据按最新状态重试。锁屏隐藏页面，解锁后更新。离线与系统后台休眠期间无法保证实时。
- 管理端有星空和浅色主题，中英文可切换。支持所有者、编辑员和只读权限，以及草稿、发布、回退、日志、备份。内容库包含 120 只守护、78 张塔罗、10,040 条双语任务、10 款水晶、40 条答案、24 条静心语、16 组勋章纹样和 4 款音乐背景。替换模型、APK 或程序代码需要重新构建。模拟订单不接入支付。
- 手机导入音频、私人生日等本机档案不会作为整份资料同步。登录本地账号无需上云。此版用于可信局域网演示，使用测试密码和测试数据。独立演示管理端刷新可直接进入，退出后的演示登录为 admin / nebula2026，**与联动管理端无关**。
- 正式联动数据保存在启动器目录的 backend/state 中。关闭服务后可备份整个文件夹。包含数据库、证书和密钥，请勿上传、公开或发给他人。请固定使用一个解压目录。没有自动合并旧版数据。默认不带用户记录。

## English quick start

For vibration, use Profile → Settings → Test vibration. Try A, B and C, select the best response, then test D. The phone motor is separate from Bluetooth audio. Pull down the short top handle for Wi-Fi or lock. Revisit book and tarot history in their respective views.

Extract the entire Windows ZIP and open **Nebula-Studio.exe**. Set a new password for admin with at least ten characters. Open Devices → Connect device. Keep the computer and phone on the same trusted private Wi-Fi. Install the APK, activate the app, choose Pair Studio, scan the code, then register a regular test account. Open Profile → Feedback and send a message. Reply in Studio. The standalone Studio HTML contains simulated data only. To stop the local service, use the system page in Studio. Keep backend/state private. Double-tap the emblem within two minutes of leaving an unlocked session to resume without typing the PIN. Manual locking, restarting or reaching two minutes requires the PIN if configured.

## 源码重建

Python 3.10 及以上，在源码根目录执行以下命令。Windows 可用 py -3 代替 python。

    python -m pip install -r requirements.txt
    python build.py
    python build_demo.py
    python start.py

build.py 会校验 src/base.html 的原始字节并顺序应用 6.0、6.1 与 6.2 的模块。保留该文件原有换行。jsQR 采用 Apache 2.0 许可，详见 vendor/jsQR-LICENSE。Windows 包含 Python 3.13.12 嵌入版和各依赖的许可文件。

Android 构建需要 JDK 17 或 21、Android SDK Platform 34、Build Tools 34.0.0 与 Eclipse ECJ。设置 ANDROID_SDK_ROOT 和 ECJ_JAR，运行 python build_android.py。脚本会在用户目录生成独立测试签名，验证对齐和 APK 中的 HTML。未提供私钥，重新构建的签名与已发布预览包不同。

Windows 启动器可用 Zig 0.13 或兼容的 MinGW 编译。准备一个空目录 stage，将 Windows x64 的 Python 3.13 官方嵌入包解压至 stage/runtime，保留 LICENSE。以下命令从项目根目录执行。

    zig cc -target x86_64-windows-gnu -Os -s -municode -Wl,--subsystem,windows windows/launcher.c -o stage/Nebula-Studio.exe
    python -m pip install --target stage/runtime/packages --platform win_amd64 --python-version 3.13 --implementation cp --only-binary=:all: -r requirements.txt
    python windows/package.py stage

自动化测试说明见仓库 6.2/CHECKLIST.md。浏览器测试另需安装 Playwright Python 包与 Chromium。管理端启动器和 APK 用于本地测试，未做商店发布或 Windows 代码签名。
