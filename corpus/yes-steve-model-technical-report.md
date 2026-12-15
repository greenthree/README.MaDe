## 摘要

本文以YSM 2.6.4 (Forge,Minecraft 1.20.1)为主要研究对象，围绕新版YSM的加密体系、序列化协议、几何反推与网络通讯四条线索展开系统逆向分析。研究素材包括：从客户端导出的加密模型样本、明文模型工程、解密解压链路各阶段的中间数据、Native DLL。

研究表明，新版YSM已不再沿用旧版Java层的AES-CBC方案，而是在Native层构建了由魔改CityHash64、参数链式更新的 XChaCha20、MT19937_64流密钥异或、魔改Zstd组成的多级保护链。其解压结果亦非任何已知格式，而是面向运行时对象系统的紧凑序列化流，版本号将其分为三个互不兼容的协议族。在V3中，模型工程被预渲染为纯几何顶点，工程层的origin、size、pivot、rotation与各面 UV 框被完全擦除，这也是还原到工程的最大挑战。

本文给出了一套针对该格式的完整还原方案。在解密层，通过动态调试穿透VMProtect、对照官方实现还原魔改CityHash与魔改Zstd的常量与控制流。在反序列化层，通过样本差分与版本对照，梳理出三代格式各自的对象骨架与字段阈值。在反渲染层，基于Blockbench立方体的特性，设计了完整的反渲染算法。在网络协议层，通过对Custom Payload通道的握手分析，还原了其数据包的用途，模型传输和加密的过程。本文同时回顾了V1 / V2历史格式的加密结构，以补完YSM三代加密的进化史。

相较于现有依赖启发式字符串搜索、仅能解密单一格式的开源项目，本工作从加密算法、序列化协议、几何还原与网络通讯四个维度建立了完整的技术图景，验证了"客户端必须能解密"这一根本约束下，任何客户端侧的加密方案最终都可被穿透。本文可为Minecraft模组安全分析、复杂渲染模组的逆向研究，以及 DRM 系统的设计参考提供方法论支持。

## 引言

[Yes Steve Model（YSM）](https://modrinth.com/mod/yes-steve-model)是一款Minecraft模型加载Mod，模型基于基岩版模型动画架构（[Entity Modeling and Animation](https://learn.microsoft.com/en-us/minecraft/creator/documents/entitymodelingandanimation?view=minecraft-bedrock-stable)）。

自YSM早期版本就添加了模型加密系统，允许模型创作者使用YSM提供的DRM系统加密模型原始文件到YSM格式文件，仅允许YSM读取而无法在Blockbench等模型编辑器中打开。

最早期的YSM(1.1.5-)版本只提供了基于AES-CBC等简单的Java层加密手段，加密Blockbench工程文件，但是除了简单的Java混淆没有提供任何保护，很快出现了直接逆向解密逻辑的解密器，和[Mixin在解密方法挂导出代码直接导出解密之后的文件](https://github.com/NekoyaHouse/nsm/blob/ysmdumper/src/main/java/me/chirin/ysmdumper/mixins/DecryptUtilsMixin.java)等攻击方案。在出现了众多攻击手段之后，YSM作者开源了旧版本YSM(1.1.5)，源码发布在[YesSteveModel/LgeacyYSM](https://github.com/YesSteveModel/LgeacyYSM)。

YSM作者为了解决这个问题，1.2.0版本起，YSM将模型保护的核心逻辑使用C++重写，编译为dll和so，并使用 VMProtect加壳和虚拟化，并将渲染也使用C++重写，这导致了明文的模型数据完全不经过Java层，在虚拟化的加持下在很长一段时间之内确保了被加密的模型*绝对*安全。为了进一步提高安全性，在2025年的版本更是推出了第三代加密方案，完全提前渲染模型，只保留必要的顶点信息，不保留任何原始Blockbench工程的资源，相当于从工程文件编译为了YSM的定制格式，且在VMProtect的虚拟化的加持下，所有相关代码均由虚拟机执行，而完全从反编译中隐藏，这不可估量地提高了逆向成本，使保护与逆向之间的对抗形成了压倒性的不对等。

> 出自[YSM文档 - 加密格式说明](https://yesstevemodel.github.io/wiki/type/#%E5%8A%A0%E5%AF%86%E6%A0%BC%E5%BC%8F%E8%AF%B4%E6%98%8E)

那么，这个YSM第三代加密方案是否真的绝对安全？第三代加密使用了哪些算法，哪些技术？在预渲染已经擦除了大量必要信息的情况下，从顶点数据恢复原始工程是否可能？

为了探究这些问题，我们的团队展开了研究。

## 初步探索

研究对象为YSM 2.6.4（Forge，Minecraft 1.20.1），可在[modrinth](https://modrinth.com/mod/yes-steve-model/version/2.6.4-forge+mc1.20.1)下载。

使用Recaf反编译之后，经过简单的静态分析，我们可以看出Mod除了有简单的Java混淆并没有其他保护，但初始化逻辑，模型加解密，渲染逻辑均为native方法。从模型的加密文件读取到渲染到画面的过程完全在Native里执行，这意味着将无法通过Hook任何Java方法导出模型的原始工程。

Native分为dll和so对应Windows和Linux版本，均使用了VMProtect 3.9加壳和虚拟化保护。其中加壳就是在通过某些环境检测（例如虚拟机、调试器）之后才释放代码段（code segment），虽然释放之后的代码是可转储的，但转储后仍然存在大量系统函数调用隐藏（IAT 加密）、VMP虚拟机代码段、VMP字符串加密、调用约定混淆导致伪代码无法正常生成和程序控制流图（CFG）损坏。所以需要先通过动态调试定位关键代码。

## Native分析

如果从启动时就用x64dbg调试，会被`VMProtect`的反调试检测到，导致拒绝运行。为规避`VMProtect`内核级反调试，可以等Native组件加载完毕后再以附加（attach）方式调试，我们还配合[TitanHide](https://github.com/mrexodia/TitanHide)在内核层面隐藏调试器特征。在`CreateFileW`设置条件断点，从模型加载（ysm文件读取）开始追踪得到返回的文件句柄。记录返回的文件句柄后，在`ReadFile`设置条件断点，匹配前述句柄。`ReadFile`返回时取其输出缓冲区地址，设置硬件断点以追踪数据流。得到数据流之后通过断点`memcpy`或`memmove`追踪数据传递，最终即可追踪到实现了加密或解密的函数。

### CityHash

> CityHash是一种[哈希函数](https://zh.wikipedia.org/zh-cn/%E6%95%A3%E5%88%97%E5%87%BD%E6%95%B8)，它主要设计用于字符串哈希，尤其在处理现代 CPU 架构下的**短字符串**时表现极度出色。

```c
/* IDA 生成的C语言伪代码 */
v56 = kMul * ((kMul * (v37 ^ v42)) ^ v37 ^ ((kMul * (v37 ^ v42)) >> 47));
v57 = kMul * ((kMul * (v38 ^ v44)) ^ v38 ^ ((kMul * (v38 ^ v44)) >> 47));
v58 = kMul * (v57 ^ (v57 >> 47)) + v34 - 0x6E50EF7FD354DA5BLL * (v32 ^ (v32 >> 47));
v59 = kMul * (v58 ^ (v43 - 0x21F0911F6424546FLL * (v56 ^ (v56 >> 47))));
v4 = kMul * ((kMul * (v59 ^ v58 ^ (v59 >> 47))) ^ ((kMul * (v59 ^ v58 ^ (v59 >> 47))) >> 47));
```

第一个传入的密码学算法中反复出现`((A * (B ^ C)) >> 47)`特征，与`CityHash`中的`ShiftMix`算法高度吻合，经与[google/cityhash](https://github.com/google/cityhash)官方实现逐段比对，确认YSM版本与标准`CityHash64`的核心差异在于三组常量（`K0`，`K1`，`K2`）与关键函数`Hash128to64`中乘子常量`kMul`的替换，此外`Hash128to64`的第二步也被改为了低 64 位与中间结果异或，而不是高 64 位。其余函数的控制流与运算逻辑保持一致。

这些常量的作用是用作乘数/加数来随机扩散所有bit。YSM修改了这些常量导致哈希函数映射改变，输入与输出与官方实现不一致，也防止了对于算法的启发式搜索。

```c
// 官方
static const uint64 k0 = 0xc3a5c85c97cb3127ULL;
static const uint64 k1 = 0xb492b66fbe98f273ULL;
static const uint64 k2 = 0x9ae16a3b2f90404fULL;
inline uint64 Hash128to64(const uint128& x) {
    const uint64 kMul = 0x9ddfea08eb382d69ULL;
    uint64 a = (Uint128Low64(x) ^ Uint128High64(x)) * kMul;
    a ^= (a >> 47);
    uint64 b = (Uint128High64(x) ^ a) * kMul;
    b ^= (b >> 47);
    b *= kMul;
    return b;
}
```

```c
// YSM
k0 = 0xE4986A230E5AAA17;
k1 = 0x91AF10802CAB25A5;
k2 = 0xAF29CE778879D9C7;
inline uint64 Hash128to64(const uint128& x) {
    const uint64 kMul = 0xDE0F6EE09BDBAB91uLL; // Modified
    // Algorithm Modified.
    return kMul * ShiftMix(kMul * (ShiftMix((Uint128Low64(x) ^ Uint128High64(x)) * kMul) ^ Uint128Low64(x)));
}
```

分析`CityHash`函数的引用之后，可以看到除了加载模型校验完整性，`CityHash`几乎用在了YSM所有需要校验数据完整性的地方，例如通讯、缓存验证。每个用途都有不同的种子，可以通过查到对应的引用看到。

| 种子 | 用途 |
| --- | --- |
| `0xD017CBBA7B5D3581` | MT19937 种子派生 |
| `0xA62B1A2C43842BC3` | XChaCha20 状态初始化 |
| `0xD1C3D1D13A99752B` | 服务端缓存解密 |
| `0x9E5599DB80C67C29` | 文件完整性校验 |
| `0xEE6FA63D570BD77B` | 网络包校验 |
| `0xF346451E53A22261` | 缓存完整性校验 |

> IDA 中 `CityHash64` 的交叉引用

### Key和IV (Initialization Vector)与校验

`.ysm`文件末尾有64字节的额外数据，经过分析，前32字节为加密Key，在后续的所有密码学算法中都有使用，接下来24字节为IV，用于随机化密文，后面的所有密码学算法也有使用，最后 8 字节是整个文件除这 8 字节以外所有内容（包括前面的 Key 和 IV）的CityHash64结果（种子为`0x9E5599DB80C67C29`），用于第一步的完整性验证。

验证文件完整性之后，取出Key和IV，传入后续的密码学函数。

> 文件末尾的 64 字节：蓝色为 Key（32 字节），绿色为 IV（24 字节），紫色为 CityHash64 校验值（8 字节）

### XChaCha20

> XChaCha20 是 ChaCha20 流密码的一个变体，其核心改进在于将原本 64 位的 **Nonce（临时随机数）** 扩展到了 **192 位**。

在验证之后，数据将会使用`XChaCha20`解密，YSM对`XChaCha20`的加密解密流程进行了修改。

首先对`Key || IV`计算`CityHash64`（种子`0xA62B1A2C43842BC3`）得到`hash`，通过`10 * (hash % 3) + 10`算出第一块的轮数（10/20/30 轮），再通过`((hash & 0x3F) | 0x40) << 6`算出第一块的大小（4096-8128 字节）。每处理完一个数据块后，不再继续使用原ChaCha上下文，而是对刚解密出的这一块计算`CityHash64`（同一个种子），用这个结果重新算出下一块的轮数和块大小，并把它异或进`ChaCha`状态的第 4-15 个字，使每个块的解密参数依赖于前一块解密后的数据。

这种链式解密一定程度上提高了攻击成本，但是由于所有过程均在一个循环中完成，抗逆向效果有限。

#### 伪代码

```python
def xchacha_update_state(ctx: XChaChaCtx, hash_v: int):
    hash_v &= 0xffffffffffffffff
    ctx.rounds = 10 * (hash_v % 3) + 10
    lo = hash_v & 0xffffffff
    hi = (hash_v >> 32) & 0xffffffff
    for i in range(4, 16, 1):
        if i % 2 == 0:
            ctx.input[i] ^= lo
        else:
            ctx.input[i] ^= hi
    return ((hash_v & 0x3f) | 0x40) << 6
    

def YSMChaCha(data: bytes, key: bytes, iv: bytes):
    # 获得第一轮
    hash = CityHash64(key + iv) # 种子为0xA62B1A2C43842BC3
    next_round_size = (hash & 0x3f | 0x40) << 6
    blockPointer = 0
    
    # Setup
    ctx = XChaChaCtx()
    ctx.rounds = 10 * (hash % 3) + 10
    result = bytearray()
    xchacha_keysetup(ctx, key, iv)

    # 解密循环
    while blockPointer < len(data):
        if blockPointer + next_round_size > len(data):
            next_round_size = len(data) - blockPointer

        enc1 = data[blockPointer:blockPointer + next_round_size]
        blockPointer += next_round_size

        dec1 = xchacha_decrypt_bytes(ctx, enc1)
        
        # 解密之后明文，确定下一次解密状态
        res_hash = CityHash64(dec1) # 种子为0xA62B1A2C43842BC3
        next_round_size = xchacha_update_state(ctx, res_hash)

        result += bytearray(dec1)
    return bytes(result)
```

### MT19937 XOR

XChaCha20解密完成后，解密的数据传入下一个密码学函数 —— `MT19937_64`流密钥异或。使用标准 `std::mt19937_64`（64 位 Mersenne Twister）PRNG算法生成流密码。

种子由 `Key || IV`（56 字节）经 CityHash64（种子`0xD017CBBA7B5D3581`）计算得到。每轮从 MT19937取 8 字节流密钥（小端序），与 `XChaCha20`解密结果逐字节异或。

MT19937异或后的数据头部前2字节构成一个小端16位整数，经按位与`0x3FF`掩码后得到随机填充的长度 `n`（最大 `1023`。我们把这段填充称为 `Nonce`，它和 XChaCha20 的 Nonce 不是一回事）。跳过 `2 + n` 字节后，剩余部分为最终压缩数据。YSM 在模型、通信报文及缓存加密的实现中，统一采用随机字节填充头部的方案。即使 `Key` 与 `IV` 固定，同样的明文前面填充长度和内容都随机的字节，加密出的密文也不一样，这消除了明文相同导致密文一致的特征，显著增强了抗基于密文模式的能力。

#### 伪代码

```c++
// 拷贝Key和IV
std::vector<uint8_t> key_iv(56);
std::memcpy(key_iv.data(), key, 32);
std::memcpy(key_iv.data() + 32, iv, 24);

// 计算种子: CityHash64(Key || IV)，Seed为0xD017CBBA7B5D3581
uint64_t seed = CityHash64(reinterpret_cast<const char*>(key_iv.data()), key_iv.size(),0xD017CBBA7B5D3581);

// 初始化标准 MT19937-64
std::mt19937_64 mt(seed);
std::vector<uint8_t> result(data.size());

for (size_t i = 0; i < data.size(); ++i) {
    if (i % 8 == 0) {
        uint64_t rnd = mt();  // 取 8 字节随机数
        for (int j = 0; j < 8 && i + j < data.size(); ++j) {
            result[i + j] = data[i + j] ^ ((rnd >> (j * 8)) & 0xFF);
        }
    }
}
```

### Zstd

MT19937解密之后，数据传到了下一个处理流程，可以清晰地看到其特征`0xFD2FB528`，也就是ZSTD压缩算法的头部Magic Number。

```c
/* IDA 生成的C语言伪代码 */
if ( *(_DWORD *)src != 0xFD2FB528 ){
        n8_1 = 0xFFFFFFFFFFFFFFF6uLL;
        if ( (*(_DWORD *)src & 0xFFFFFFF0) != 0x184D2A50 )
          goto LABEL_36;
        n8_1 = 8;
        if ( srcSize < 8 )
          goto LABEL_36;
        zfhPtr->frameContentSize = *((unsigned int *)src + 1);
        zfhPtr->frameType = ZSTD_skippableFrame;
LABEL_35:
        n8_1 = 0;
        goto LABEL_36;
}
```

解析到Zstd头部之后，传递到了解析块信息方法，但是这个方法也并非标准的Zstd实现。

对于block_header，YSM进行了重新排列，格式和官方版本差距很大，并且使用异或加密了块大小，而加密的块大小也是从前后两段拼起来的。

```c
// block_header格式

// 官方
bit 0:    lastBlock
bit 1-2:  blockType
bit 3+:   blockSize

// YSM
bit 7:    lastBlock
bit 5-6:  blockType
bit 0-4 + bit 8-23: blockSize（bit 0-4 为高 5 位，bit 8-23 为低 16 位，整体再异或 0xD4E9）

// 块大小解析

// 官方
cSize = blockHeader >> 3

// YSM
cSize = (((blockHeader & 0x1F) << 16) | (blockHeader >> 8)) ^ 0xD4E9

// === 官方 ZSTD_getcBlockSize ===
static size_t ZSTD_getcBlockSize(const void* src, size_t srcSize,
                                  blockProperties_t* bpPtr) {
    U32 cBlockHeader = MEM_readLE24(src);
    bpPtr->lastBlock = cBlockHeader & 1;
    bpPtr->blockType = (cBlockHeader >> 1) & 3;
    bpPtr->origSize = (cBlockHeader >> 3) & 0x1FFFFF;
    return cBlockHeader >> 3;
}

// === YSM ZSTD_getcBlockSize ===
static size_t ZSTD_getcBlockSize(const void* src, size_t srcSize,
                                  blockProperties_t* bpPtr) {
    U32 cBlockHeader = MEM_readLE24(src);
    bpPtr->lastBlock = (cBlockHeader >> 7) & 1;          // bit 7
    bpPtr->blockType = (cBlockHeader >> 5) & 3;          // bit 5-6
    bpPtr->origSize = (((cBlockHeader & 0x1F) << 16) | (cBlockHeader >> 8)) ^ 0xD4E9;
    return (((cBlockHeader & 0x1F) << 16) | (cBlockHeader >> 8)) ^ 0xD4E9;
}
```

同时还对块类型的Opcode进行了重排序，会导致官方的Zstd错误地识别指令，导致解压过程输出大量错误的数据或未解压数据。

| Opcode | 标准指令 | YSM 指令 |
|:------:|---------|---------|
| `0` | `bt_raw`（原样拷贝） | `bt_compressed`（压缩块） |
| `1` | `bt_rle`（行程编码） | `bt_rle`（行程编码） |
| `2` | `bt_compressed`（压缩块） | `bt_reserved`（保留） |
| `3` | `bt_reserved`（保留） | `bt_raw`（原样拷贝） |

此外，帧头里的内容校验（XXHash）也被改过，最简单的处理是清掉帧头里的校验标志位，让解压时跳过校验。按照YSM的语义完成修改之后，终于成功解压，得到了未压缩的数据。

## 反序列化

在完成了解密和解压之后，虽然数据看上去是明文，但是并没有变成任何有效的格式或者`Blockbench`工程。

> 解压之后的数据

很显然这就是YSM最终的定制格式也就是一套自定义的对象序列化流，在Native中内部消费，甚至不会落到JVM，但是对比多个模型的数据后发现，解压后数据开头的 4 字节（小端 uint32，这个样本里是`20`）也不是魔数，而是格式版本（format），和文件头里`<format>`字段的值一致，这个数字与模型发布时间相关，越新的模型使用的YSM版本越高，也就是导出的格式版本越高。

在对比了从YSM的Discord中下载的大量模型之后，我们在版本号上找到了两个分水岭，把它分成三段，对应两次大的改动，每次几乎都重写了这套格式。为了和 .ysm 文件本身的三代加密（V1、V2、V3，见后文[历史版本](#历史版本)）区分，下文把这三段称为第一、二、三代格式：第一代 format < 4，第二代 4–15，第三代 > 15，它们都属于 V3。

### 数据消费

摊开一个文件，可以看到有很多`0x04`、`0x07`这样的小字节来表达字符串长度，但是字符串长度超过127时，前字节的高位则是1，这是VarInt的模式，说明YSM的消费模式极有可能参考自Minecraft的PacketBuffer中对于ByteBuf的消费模式，在更多分析后，发现其读取模式中实现了四种基础数据类型为VarInt， VarLong，VarString（UTF-8），ByteArray都和Mojang在FriendlyByteBuf/PacketBuffer中的实现一致。

> Minecraft协议中的写入VarInt方法

### format < 4 第一代格式

第一代格式是一个突破口，因为YSM刚刚经历了上一代AES加密的攻击风波，大量的模型被解密，这些被解密的模型的作者紧急迁移到了最新的Native加密，这导致我们获得了很多旧格式和新格式对应的样本，为分析创造了极其有利的条件。

结合对Native的调试并从一个样本入手，在读取到format之后进入了消费流程，第一个值为一个VarInt，这个值后面则是一段空字节，而这个值就是空字节的长度，这个设计令人费解，我们初步理解为某种混淆性的保留，我们将这一段称为`SkipPrefix`。

观察接下来的数据，多个同样的结构：一个整数N（VarInt），然后是N段重复的结构，这是一段长度前缀的数组，Minecraft协议中很多包也有类似的编码模式。模型每组以一个VarInt的内部ID开头（1、2、3 分别对应 main、arm、arrow），中间夹一个0x01，然后是模型数据本身，动画也是同样的排列。这里存的并不是模型的json文本，而是按骨骼、立方体、面逐层排列的二进制结构，每个面只有法线和四个顶点的坐标与UV，也就是预渲染数据，解析之后才能还原成模型的json。

比较特殊的是第三段贴图：名字后面先是一个0x01，接着存的并不是PNG文件，而是一个原始的RGBA像素流（每个像素4字节），后面再跟Width和Height，解码时要按宽高把像素重新编码成PNG。

这样的长度前缀的数组有六组，经过对比最终完全探明格式：

```figure
const css = [
  '.ysm-l{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;font-size:13px;line-height:1.45;text-align:left}',
  '.ysm-steps{display:grid;grid-template-columns:max-content minmax(0,1fr);border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.ysm-step{display:contents}',
  '.ysm-c{display:flex;align-items:center;padding:7px 0}',
  '.ysm-step+.ysm-step>.ysm-c{border-top:1px solid var(--mat-sys-outline-variant)}',
  '.ysm-c--name{flex-direction:column;align-items:flex-start;justify-content:center;padding-right:28px;font:600 12.5px/1.4 var(--app-font-mono)}',
  '.ysm-cond{font:400 11.5px/1.4 var(--app-font-mono);color:var(--mat-sys-on-surface-variant)}',
  '.ysm-c--body{flex-wrap:wrap;gap:6px 12px}',
  '.ysm-rec{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px}',
  '.ysm-cells{display:inline-flex;flex-wrap:wrap;row-gap:4px}',
  '.ysm-cell{--c:var(--md-chart-gray);display:inline-flex;align-items:baseline;gap:5px;padding:1px 8px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent);font:12px/1.6 var(--app-font-mono);white-space:nowrap}',
  '.ysm-l.ysm-keys{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:14px;font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-key{display:inline-flex;align-items:center;gap:6px}',
  '.ysm-key i{width:12px;height:12px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent)}',
  '.ysm-cell+.ysm-cell{margin-left:-1px}',
  '.ysm-cell small{font-size:11px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-x{font:12px/1.6 var(--app-font-mono);color:var(--mat-sys-on-surface-variant);white-space:nowrap}',
  '.ysm-note{font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '@media (max-width:599px){.ysm-steps{grid-template-columns:minmax(0,1fr)}.ysm-c--name{padding-bottom:2px}.ysm-step>.ysm-c--body,.ysm-step+.ysm-step>.ysm-c--body{border-top:0;padding-top:4px}}',
].join('');
const TYPES = {
  varint: ['VarInt', 'blue'],
  str: ['VarString（VarInt 长度 + UTF-8）', 'green'],
  bytes: ['ByteArray（VarInt 长度 + 字节）', 'orange'],
  obj: ['结构化数据', 'purple'],
  pad: ['空字节', 'gray'],
};
const used = new Set();
const cell = (t, type, sub = '') => {
  used.add(type);
  return `<span class="ysm-cell" style="--c:var(--md-chart-${TYPES[type][1]})">${t}${sub ? `<small>${sub}</small>` : ''}</span>`;
};
const keys = () => `<div class="ysm-l ysm-keys">${Object.entries(TYPES).filter(([k]) => used.has(k)).map(([, [label, c]]) =>
  `<span class="ysm-key" style="--c:var(--md-chart-${c})"><i></i>${label}</span>`).join('')}</div>`;
const cells = (...xs) => `<span class="ysm-cells">${xs.join('')}</span>`;
const xn = '<span class="ysm-x">× N</span>';
const text = (s) => `<span class="ysm-x">${s}</span>`;
const rec = (...xs) => `<span class="ysm-rec">${cells(...xs)}${xn}</span>`;
const steps = (rows) => `<div class="ysm-l ysm-steps">${rows.map(([name, body, o = {}]) =>
  `<div class="ysm-step"><span class="ysm-c ysm-c--name">${name}${o.cond ? `<span class="ysm-cond">${o.cond}</span>` : ''}</span>` +
  `<span class="ysm-c ysm-c--body">${body}${o.note ? `<span class="ysm-note">${o.note}</span>` : ''}</span></div>`).join('')}</div>`;
const table = steps([
  ['SkipPrefix', cells(cell('Length', 'varint'), cell('SkipPrefix', 'pad'))],
  ['Models', cells(cell('ModelCount', 'varint')) + rec(cell('ModelId', 'varint'), cell('Marker', 'varint', '0x01'), cell('Model', 'obj'))],
  ['Animations', cells(cell('AnimationCount', 'varint')) + rec(cell('AnimationId', 'varint'), cell('Marker', 'varint'), cell('Animation', 'obj'))],
  ['Textures', cells(cell('TextureCount', 'varint')) + rec(cell('TextureName', 'str'), cell('Marker', 'varint', '0x01'), cell('RGBA_Bytes', 'bytes'), cell('Width', 'varint'), cell('Height', 'varint'))],
  ['ModelTable', rec(cell('ModelId', 'varint'), cell('ModelHash', 'str', 'SHA-256'))],
  ['AnimationTable', rec(cell('AnimationId', 'varint'), cell('AnimationHash', 'str', 'SHA-256'))],
  ['TextureTable', rec(cell('TextureName', 'str'), cell('TextureHash', 'str', 'SHA-256'))],
]);
return `<figure><style>${css}</style>${table}${keys()}</figure>`;
```

后三个是内部ID或名字到SHA-256的对照表。对照.ysm文件头部（被称为`YSGPHeader`）的Source SHA-256清单可以发现：清单中的资源路径是按SHA-256索引的，借助这几个表就能把资源恢复成原始文件名，按照它们进行提取即可还原到Blockbench工程文件。

>  事实上解析并不需要这个YSGPHeader，因为在我们的后续分析中，服务器下发的模型并没有YSGPHeader。

> YSM文件头部的Source SHA-256表

### format 4–15 第二代格式

这一代和第一代的整体结构差异*不大*，但是在各个版本之间都有不同：贴图后面多了法线、高光等子贴图（subTextures），format 9 之后（format > 9）又加入了动画控制器和音效两段。在第一代结构的基础上简单扩展之后，即可完成解析。

结构上额外新增了Metadata（我们称其为`YSMJson`）字段，包含作者信息等数据。经过对于多个中间版本的分析，最终得出一份通用的格式：

```figure
const css = [
  '.ysm-l{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;font-size:13px;line-height:1.45;text-align:left}',
  '.ysm-steps{display:grid;grid-template-columns:max-content minmax(0,1fr);border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.ysm-step{display:contents}',
  '.ysm-c{display:flex;align-items:center;padding:7px 0}',
  '.ysm-step+.ysm-step>.ysm-c{border-top:1px solid var(--mat-sys-outline-variant)}',
  '.ysm-c--name{flex-direction:column;align-items:flex-start;justify-content:center;padding-right:28px;font:600 12.5px/1.4 var(--app-font-mono)}',
  '.ysm-cond{font:400 11.5px/1.4 var(--app-font-mono);color:var(--mat-sys-on-surface-variant)}',
  '.ysm-c--body{flex-wrap:wrap;gap:6px 12px}',
  '.ysm-rec{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px}',
  '.ysm-cells{display:inline-flex;flex-wrap:wrap;row-gap:4px}',
  '.ysm-cell{--c:var(--md-chart-gray);display:inline-flex;align-items:baseline;gap:5px;padding:1px 8px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent);font:12px/1.6 var(--app-font-mono);white-space:nowrap}',
  '.ysm-l.ysm-keys{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:14px;font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-key{display:inline-flex;align-items:center;gap:6px}',
  '.ysm-key i{width:12px;height:12px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent)}',
  '.ysm-cell+.ysm-cell{margin-left:-1px}',
  '.ysm-cell small{font-size:11px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-x{font:12px/1.6 var(--app-font-mono);color:var(--mat-sys-on-surface-variant);white-space:nowrap}',
  '.ysm-note{font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '@media (max-width:599px){.ysm-steps{grid-template-columns:minmax(0,1fr)}.ysm-c--name{padding-bottom:2px}.ysm-step>.ysm-c--body,.ysm-step+.ysm-step>.ysm-c--body{border-top:0;padding-top:4px}}',
].join('');
const TYPES = {
  varint: ['VarInt', 'blue'],
  str: ['VarString（VarInt 长度 + UTF-8）', 'green'],
  bytes: ['ByteArray（VarInt 长度 + 字节）', 'orange'],
  obj: ['结构化数据', 'purple'],
  pad: ['空字节', 'gray'],
};
const used = new Set();
const cell = (t, type, sub = '') => {
  used.add(type);
  return `<span class="ysm-cell" style="--c:var(--md-chart-${TYPES[type][1]})">${t}${sub ? `<small>${sub}</small>` : ''}</span>`;
};
const keys = () => `<div class="ysm-l ysm-keys">${Object.entries(TYPES).filter(([k]) => used.has(k)).map(([, [label, c]]) =>
  `<span class="ysm-key" style="--c:var(--md-chart-${c})"><i></i>${label}</span>`).join('')}</div>`;
const cells = (...xs) => `<span class="ysm-cells">${xs.join('')}</span>`;
const xn = '<span class="ysm-x">× N</span>';
const text = (s) => `<span class="ysm-x">${s}</span>`;
const rec = (...xs) => `<span class="ysm-rec">${cells(...xs)}${xn}</span>`;
const steps = (rows) => `<div class="ysm-l ysm-steps">${rows.map(([name, body, o = {}]) =>
  `<div class="ysm-step"><span class="ysm-c ysm-c--name">${name}${o.cond ? `<span class="ysm-cond">${o.cond}</span>` : ''}</span>` +
  `<span class="ysm-c ysm-c--body">${body}${o.note ? `<span class="ysm-note">${o.note}</span>` : ''}</span></div>`).join('')}</div>`;
const table = steps([
  ['SkipPrefix', cells(cell('SkipPrefixLen', 'varint'), cell('SkipPrefix', 'pad'))],
  ['Models', rec(cell('id', 'varint'), cell('marker', 'varint'), cell('body', 'obj'))],
  ['Animations', rec(cell('id', 'varint'), cell('marker', 'varint'), cell('body', 'obj'))],
  ['AnimationControllers', text('× N + Table'), { cond: 'format > 9' }],
  ['Textures', rec(cell('name', 'str'), cell('RGBA', 'bytes'), cell('W', 'varint'), cell('H', 'varint'), cell('subTextures', 'obj'))],
  ['Sounds', text('× N + Table'), { cond: 'format > 9' }],
  ['ExtraTextures', rec(cell('avatarName', 'str'), cell('RGBA', 'bytes'), cell('W', 'varint'), cell('H', 'varint'))],
  ['ModelTable', rec(cell('id', 'varint'), cell('hash', 'str'))],
  ['AnimationTable', rec(cell('id', 'varint'), cell('hash', 'str'))],
  ['TextureTable', rec(cell('name', 'str'), cell('hash', 'str'), cell('specialTextureHash', 'obj'))],
  ['YSMJson', '', { note: '作者信息等元数据' }],
]);
return `<figure><style>${css}</style>${table}${keys()}</figure>`;
```

### format > 15 第三代格式

第三代格式中，资源块出现的顺序整个重新排序了，这是一次完全的重构：音频与脚本文件被提到了最前面，模型反而被排到了末尾。资源对象不再依赖后置映射表来与SHA-256关联，而是自带sha256字段。并引入了多个新的资源类型例如SubEntities（载具，投掷物等），而在版本26中载具和投掷物贴图的布局也有了拆分。

经过一些调试和分析，我们得出了最新的第三代的通用格式：

```figure
const css = [
  '.ysm-l{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;font-size:13px;line-height:1.45;text-align:left}',
  '.ysm-steps{display:grid;grid-template-columns:max-content minmax(0,1fr);border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.ysm-step{display:contents}',
  '.ysm-c{display:flex;align-items:center;padding:7px 0}',
  '.ysm-step+.ysm-step>.ysm-c{border-top:1px solid var(--mat-sys-outline-variant)}',
  '.ysm-c--name{flex-direction:column;align-items:flex-start;justify-content:center;padding-right:28px;font:600 12.5px/1.4 var(--app-font-mono)}',
  '.ysm-cond{font:400 11.5px/1.4 var(--app-font-mono);color:var(--mat-sys-on-surface-variant)}',
  '.ysm-c--body{flex-wrap:wrap;gap:6px 12px}',
  '.ysm-rec{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px}',
  '.ysm-cells{display:inline-flex;flex-wrap:wrap;row-gap:4px}',
  '.ysm-cell{--c:var(--md-chart-gray);display:inline-flex;align-items:baseline;gap:5px;padding:1px 8px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent);font:12px/1.6 var(--app-font-mono);white-space:nowrap}',
  '.ysm-l.ysm-keys{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:14px;font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-key{display:inline-flex;align-items:center;gap:6px}',
  '.ysm-key i{width:12px;height:12px;border:1px solid color-mix(in srgb,var(--c) 60%,var(--mat-sys-outline));background:color-mix(in srgb,var(--c) 16%,transparent)}',
  '.ysm-cell+.ysm-cell{margin-left:-1px}',
  '.ysm-cell small{font-size:11px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-x{font:12px/1.6 var(--app-font-mono);color:var(--mat-sys-on-surface-variant);white-space:nowrap}',
  '.ysm-note{font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '@media (max-width:599px){.ysm-steps{grid-template-columns:minmax(0,1fr)}.ysm-c--name{padding-bottom:2px}.ysm-step>.ysm-c--body,.ysm-step+.ysm-step>.ysm-c--body{border-top:0;padding-top:4px}}',
].join('');
const TYPES = {
  varint: ['VarInt', 'blue'],
  str: ['VarString（VarInt 长度 + UTF-8）', 'green'],
  bytes: ['ByteArray（VarInt 长度 + 字节）', 'orange'],
  obj: ['结构化数据', 'purple'],
  pad: ['空字节', 'gray'],
};
const used = new Set();
const cell = (t, type, sub = '') => {
  used.add(type);
  return `<span class="ysm-cell" style="--c:var(--md-chart-${TYPES[type][1]})">${t}${sub ? `<small>${sub}</small>` : ''}</span>`;
};
const keys = () => `<div class="ysm-l ysm-keys">${Object.entries(TYPES).filter(([k]) => used.has(k)).map(([, [label, c]]) =>
  `<span class="ysm-key" style="--c:var(--md-chart-${c})"><i></i>${label}</span>`).join('')}</div>`;
const cells = (...xs) => `<span class="ysm-cells">${xs.join('')}</span>`;
const xn = '<span class="ysm-x">× N</span>';
const text = (s) => `<span class="ysm-x">${s}</span>`;
const rec = (...xs) => `<span class="ysm-rec">${cells(...xs)}${xn}</span>`;
const steps = (rows) => `<div class="ysm-l ysm-steps">${rows.map(([name, body, o = {}]) =>
  `<div class="ysm-step"><span class="ysm-c ysm-c--name">${name}${o.cond ? `<span class="ysm-cond">${o.cond}</span>` : ''}</span>` +
  `<span class="ysm-c ysm-c--body">${body}${o.note ? `<span class="ysm-note">${o.note}</span>` : ''}</span></div>`).join('')}</div>`;
const table = steps([
  ['SoundFiles', rec(cell('name', 'str'), cell('hash', 'str'), cell('bytes', 'bytes'))],
  ['FunctionFiles', rec(cell('name', 'str'), cell('hash', 'str'), cell('bytes', 'bytes'))],
  ['LanguageFiles', rec(cell('name', 'str'), cell('hash', 'str'), cell('nodeCount', 'varint'), cell('key-value-pairs', 'str', '× nodeCount'))],
  ['SubEntities', xn, { note: 'format &lt; 26：统一列表，format ≥ 26：Vehicles + Projectiles 拆分' }],
  ['Sentinel', cells(cell('1', 'varint'))],
  ['Animations', rec(cell('id', 'varint'), cell('body', 'obj'))],
  ['AnimationControllers', rec(cell('name', 'str'), cell('hash', 'str'), cell('body', 'obj'))],
  ['TextureFiles', rec(cell('name', 'str'), cell('hash', 'str'), cell('image', 'bytes'), cell('W', 'varint'), cell('H', 'varint'), cell('format', 'varint'), cell('flag', 'varint'), cell('subTextures', 'obj'))],
  ['Models', rec(cell('id', 'varint'), cell('body', 'obj'))],
  ['YSMJson', '', { note: '信息、动作和文件映射' }],
]);
return `<figure><style>${css}</style>${table}${keys()}</figure>`;
```

这一代格式中，信息，动作，以及文件映射都储存在了YSMJson中，其中文件映射对我们的还原工作有极大的帮助，可以帮助我们轻松的还原出模型的工程结构。

```json
{
  "player": {
    "model": {
      "main": "models/main.json",
      "arm": "models/arm.json"
    },
    "animation": {
      "main": "animations/main.animation.json",
      "arm": "animations/arm.animation.json",
      "extra": "animations/extra.animation.json",
      "tac": "animations/tac.animation.json"
    },
    "animation_controllers": [
      "controller/Controller.json"
    ],
    "texture": [
      {
        "uv": "textures/default.png"
      }
    ]
  }
}
```

## 反渲染

V3中有一个非常令人困惑的问题：无论是哪一代格式，提取出的模型里Blockbench工程的origin、size、pivot、rotation和各面的UV框一个都没有，只有顶点坐标、法线和必要的UV。

这代表了在新版本YSM中，导出阶段就已对模型进行了预渲染，将Blockbench工程预渲染成了纯几何数据。换句话说，加密侧完全擦除了工程文件层结构信息，使得即便完成所有反序列化，导出的模型也只是糊成一团的顶点，无法在Blockbench中还原为可编辑的工程，这也成为了保护模型的最终手段。

我们可以得到的信息只有：每个面带一个法线 $\vec{n}$、四个顶点 $v_0， v_1， v_2， v_3$ 以及它们的 UV 坐标。而这些信息远不足以恢复Blockbench工程。

```figure
const ink = tokens.text, muted = tokens.muted, accent = colors[0];
const f = (n) => Math.round(n * 10) / 10;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const unit = (a) => a.map((x) => x / Math.hypot(...a));
const cross = ([a, b, c], [d, e, g]) => [b * g - c * e, c * d - a * g, a * e - b * d];
const SX = [0.92, 0, -0.62], SY = [0.22, -0.95, 0.36];
const toward = unit(cross(SY, SX));
const view = (cx, cy, s) => (p) => [f(cx + s * dot(SX, p)), f(cy + s * dot(SY, p))];
const seg = (a, b, color, o = {}) =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:${color};stroke-width:${o.w ?? 1}${o.dash ? `;stroke-dasharray:${o.dash}` : ''}${o.opacity ? `;opacity:${o.opacity}` : ''}"/>`;
const arrow = (a, b, color, o = {}) => {
  const h = o.head ?? 8, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  const m = [f(b[0] - ux * h), f(b[1] - uy * h)], nx = -uy * h * 0.4, ny = ux * h * 0.4;
  return seg(a, m, color, { w: o.w ?? 1.8 }) +
    `<path d="M${b[0]} ${b[1]}L${f(m[0] + nx)} ${f(m[1] + ny)}L${f(m[0] - nx)} ${f(m[1] - ny)}Z" style="fill:${color}"/>`;
};
const vtx = ([x, y], i, anchor) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" style="fill:${ink}"><tspan style="font:italic 16px KaTeX_Math,serif">v</tspan><tspan dy="4" style="font:11px KaTeX_Main,serif">${i}</tspan></text>`;

const rad = Math.PI / 180;
const Rx = (t) => [[1, 0, 0], [0, Math.cos(t), -Math.sin(t)], [0, Math.sin(t), Math.cos(t)]];
const Ry = (t) => [[Math.cos(t), 0, Math.sin(t)], [0, 1, 0], [-Math.sin(t), 0, Math.cos(t)]];
const Rz = (t) => [[Math.cos(t), -Math.sin(t), 0], [Math.sin(t), Math.cos(t), 0], [0, 0, 1]];
const mm = (A, B) => A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
const mv = (M, v) => M.map((row) => dot(row, v));
const R = mm(mm(Ry(-25 * rad), Rx(18 * rad)), Rz(12 * rad));

const corners = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x, y, z]);
const faces = [];
for (let k = 0; k < 3; k++) {
  for (const s of [-1, 1]) {
    const [i, j] = [0, 1, 2].filter((t) => t !== k);
    const n = [0, 0, 0];
    n[k] = s;
    const quad = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
      const c = [...n];
      c[i] = a;
      c[j] = b;
      return c;
    });
    faces.push({ n, quad });
  }
}
const edges = [];
for (const c of corners) {
  for (let k = 0; k < 3; k++) {
    if (c[k] < 0) {
      const d = [...c];
      d[k] = 1;
      edges.push([c, d, k]);
    }
  }
}
const vis = (n) => dot(mv(R, n), toward) > 1e-6;
const shown = ([a, , k]) => [0, 1, 2].filter((t) => t !== k).some((t) => {
  const n = [0, 0, 0];
  n[t] = a[t];
  return vis(n);
});
const light = unit([-0.4, 1, 0.6]);

const W = 360, H = 290;
const P = view(W / 2, 136, 54);
const T = (p) => P(mv(R, p));
const top = faces.filter(({ n }) => vis(n)).sort((a, b) => mv(R, b.n)[1] - mv(R, a.n)[1])[0];

let body = '';
body += edges.filter((e) => !shown(e)).map(([a, b]) => seg(T(a), T(b), muted, { dash: '3 3', opacity: 0.7 })).join('');
for (const face of faces.filter(({ n }) => vis(n))) {
  const lit = face === top ? `fill:${accent};fill-opacity:0.22` : `fill:${ink};fill-opacity:${(0.03 + 0.07 * Math.max(0, dot(mv(R, face.n), light))).toFixed(3)}`;
  body += `<polygon points="${face.quad.map((p) => T(p).join(',')).join(' ')}" style="${lit}"/>`;
}
body += edges.filter(shown).map(([a, b]) => seg(T(a), T(b), ink, { w: 1.6 })).join('');

const c = T(top.n);
top.quad.forEach((p, i) => {
  const q = T(p);
  const dx = q[0] - c[0], dy = q[1] - c[1], len = Math.hypot(dx, dy);
  body += `<circle cx="${q[0]}" cy="${q[1]}" r="3.6" style="fill:${ink}"/>`;
  body += vtx([f(q[0] + (dx / len) * 16), f(q[1] + (dy / len) * 14 + 5)], i, dx < -4 ? 'end' : dx > 4 ? 'start' : 'middle');
});
const tipN = T(top.n.map((x) => x * 2.15));
body += arrow(c, tipN, ink);
body += `<circle cx="${c[0]}" cy="${c[1]}" r="2.4" style="fill:${ink}"/>`;
body += `<g style="fill:${ink}"><text x="${f(tipN[0] + 8)}" y="${f(tipN[1] + 4)}" style="font:italic 17px KaTeX_Math,serif">n</text>` +
  `<path d="M${f(tipN[0] + 8.5)} ${f(tipN[1] - 9)}h9m-2.5 -2.3l2.5 2.3l-2.5 2.3" style="fill:none;stroke:${ink};stroke-width:1"/></g>`;
body += `<text x="${W / 2}" y="${H - 10}" text-anchor="middle" style="fill:${muted};font-size:12px">预渲染之后，每个面只剩法线、四个顶点和它们的 UV</text>`;

return `<figure>
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="一个旋转过的立方体，高亮的面上标出四个顶点 v0 到 v3 和法线 n">${body}</svg>
</figure>`;
```

事情的转机出现在了Blockbench模型的一个特性：Blockbench的立方体并不是任意网格，它有非常强的几何约束

- 每个立方体的局部坐标系下是轴对齐的;
- 立方体整体可以绕中心做三轴旋转，旋转后6个面的法线在世界坐标系下变成立方体局部坐标系的三个基向量及其反向
- 每个面的UV是纹理空间中的一个矩形，且矩形的两条边分别对应该面在局部坐标系下的两个切向

这些特性为根据顶点重建整个模型提供了可能性，于是我们展开了反渲染算法设计。

### 恢复旋转（Rotation）

我们第一个入手点是恢复各个面对应的立方体的Rotation（旋转）。

要恢复一个被旋转过的立方体，首先得知道它的朝向（Facing），也就是它的三根局部坐标轴在3D世界空间中各自指向的方向。法线已经可以确定一组方向，但以法线为轴旋转的角度仍然无法确定。然而Blockbench的特性是纹理坐标的UV方向必然平行于面的某两条边。也就是在UV矩形里，只有 $u$ 在变、$v$ 不变的那条边，在3D世界空间里的方向（取 $u$ 增大的方向）就是该面的U切向 $\vec{T_u}$，同理，只有 $v$ 在变、$u$ 不变的边对应V切向 $\vec{T_v}$。

只要遍历每个面的四条相邻边，就能根据它们UV差值的形态判断这条边对应世界空间中的哪个方向，从而提取出该面的两个切向。这样，每个面就可以推导出三个独立的方向：法线、U切向、V切向。

```figure
const ink = tokens.text, muted = tokens.muted, cu = colors[0], cv = colors[2];
const f = (n) => Math.round(n * 10) / 10;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const SX = [0.92, 0, -0.62], SY = [0.22, -0.95, 0.36];
const view = (cx, cy, s) => (p) => [f(cx + s * dot(SX, p)), f(cy + s * dot(SY, p))];
const seg = (a, b, color, o = {}) =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:${color};stroke-width:${o.w ?? 1}"/>`;
const arrow = (a, b, color, o = {}) => {
  const h = o.head ?? 9, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  const m = [f(b[0] - ux * h), f(b[1] - uy * h)], nx = -uy * h * 0.4, ny = ux * h * 0.4;
  return seg(a, m, color, { w: o.w ?? 2.6 }) +
    `<path d="M${b[0]} ${b[1]}L${f(m[0] + nx)} ${f(m[1] + ny)}L${f(m[0] - nx)} ${f(m[1] - ny)}Z" style="fill:${color}"/>`;
};
const label = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.anchor ?? 'middle'}" style="fill:${o.color ?? ink};font-size:${o.size ?? 13}px${o.weight ? `;font-weight:${o.weight}` : ''}">${s}</text>`;
const m = (s) => `<tspan style="font-family:KaTeX_Math,serif;font-style:italic">${s}</tspan>`;
const vtx = ([x, y], i, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" style="fill:${ink}"><tspan style="font:italic 16px KaTeX_Math,serif">v</tspan><tspan dy="4" style="font:11px KaTeX_Main,serif">${i}</tspan></text>`;
const vecLabel = ([x, y], name, sub, color) =>
  `<g style="fill:${color}"><text x="${x}" y="${y}" style="font:italic 17px KaTeX_Math,serif">${name}</text>` +
  `<text x="${f(x + 10)}" y="${f(y + 4)}" style="font:11px KaTeX_Math,serif;font-style:italic">${sub}</text>` +
  `<path d="M${f(x + 1)} ${f(y - 14)}h9m-2.5 -2.3l2.5 2.3l-2.5 2.3" style="fill:none;stroke:${color};stroke-width:1"/></g>`;
const outward = (a, b, center, d) => {
  const mid = lerp(a, b, 0.5), dx = mid[0] - center[0], dy = mid[1] - center[1], len = Math.hypot(dx, dy);
  return [f(mid[0] + (dx / len) * d), f(mid[1] + (dy / len) * d)];
};

const rad = Math.PI / 180;
const Rx = (t) => [[1, 0, 0], [0, Math.cos(t), -Math.sin(t)], [0, Math.sin(t), Math.cos(t)]];
const Ry = (t) => [[Math.cos(t), 0, Math.sin(t)], [0, 1, 0], [-Math.sin(t), 0, Math.cos(t)]];
const Rz = (t) => [[Math.cos(t), -Math.sin(t), 0], [Math.sin(t), Math.cos(t), 0], [0, 0, 1]];
const mm = (A, B) => A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
const mv = (M, v) => M.map((row) => dot(row, v));
const R = mm(mm(Ry(-20 * rad), Rx(-35 * rad)), Rz(12 * rad));

const W = 720, H = 290, CY = 150;
const P = view(170, CY, 58);
const local = [[-1.5, 1, 0], [1.5, 1, 0], [1.5, -1, 0], [-1.5, -1, 0]];
const w = local.map((p) => P(mv(R, p)));
const wc = lerp(w[0], w[2], 0.5);

let body = '';
body += `<polygon points="${w.map((p) => p.join(',')).join(' ')}" style="fill:${ink};fill-opacity:0.07;stroke:${ink};stroke-width:1.6"/>`;
body += arrow(lerp(w[0], w[1], 0.12), lerp(w[0], w[1], 0.88), cu);
body += arrow(lerp(w[1], w[2], 0.12), lerp(w[1], w[2], 0.88), cv);
body += w.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" style="fill:${ink}"/>`).join('');
w.forEach((p, i) => {
  const dx = p[0] - wc[0], dy = p[1] - wc[1], len = Math.hypot(dx, dy);
  body += vtx([f(p[0] + (dx / len) * 16), f(p[1] + (dy / len) * 14 + 5)], i);
});
const tu = outward(w[0], w[1], wc, 20), tv = outward(w[1], w[2], wc, 22);
body += vecLabel([f(tu[0] - 8), f(tu[1] + 6)], 'T', 'u', cu) + vecLabel([f(tv[0] - 4), f(tv[1] + 6)], 'T', 'v', cv);

body += arrow([322, CY], [398, CY], ink, { w: 1.6, head: 8 }) + label(360, CY - 12, '对应');

const x0 = 452, x1 = 632, y0 = 96, y1 = 216;
body += arrow([406, 70], [x1 + 30, 70], muted, { w: 1, head: 6 }) + label(x1 + 40, 75, m('u'), { color: muted, size: 15 });
body += arrow([406, y0 - 10], [406, y1 + 26], muted, { w: 1, head: 6 }) + label(406, y1 + 44, m('v'), { color: muted, size: 15 });
const uv = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
body += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" style="fill:${ink};fill-opacity:0.07;stroke:${ink};stroke-width:1.6"/>`;
body += arrow(lerp(uv[0], uv[1], 0.1), lerp(uv[0], uv[1], 0.9), cu);
body += arrow(lerp(uv[1], uv[2], 0.12), lerp(uv[1], uv[2], 0.88), cv);
body += uv.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" style="fill:${ink}"/>`).join('');
body += vtx([x0 - 10, y0 - 6], 0, 'end') + vtx([x1 + 10, y0 - 6], 1, 'start') + vtx([x1 + 10, y1 + 18], 2, 'start') + vtx([x0 - 10, y1 + 18], 3, 'end');
body += label((x0 + x1) / 2, y0 - 10, `Δ${m('u')} ≠ 0，Δ${m('v')} = 0`, { color: cu, size: 14 });
body += label(x1 + 14, (y0 + y1) / 2 - 4, `Δ${m('u')} = 0`, { color: cv, size: 14, anchor: 'start' }) +
  label(x1 + 14, (y0 + y1) / 2 + 16, `Δ${m('v')} ≠ 0`, { color: cv, size: 14, anchor: 'start' });

body += label(170, 24, '(a) 世界空间：顶点位置', { weight: 600, size: 14 }) + label(542, 24, '(b) UV 空间：纹理坐标', { weight: 600, size: 14 });
body += label(W / 2, H - 12, `UV 里只有 ${m('u')} 在变的边，在世界空间里的方向就是 <tspan style="fill:${cu}">U 切向</tspan>，只有 ${m('v')} 在变的边是 <tspan style="fill:${cv}">V 切向</tspan>`, { color: muted, size: 12 });

return `<figure>
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="左边是世界空间里倾斜的一个面，v0 到 v1 的边是 U 切向，v1 到 v2 的边是 V 切向，右边是它在纹理上对应的矩形，上边只有 u 在变，右边只有 v 在变">${body}</svg>
<figcaption>左边是3D世界空间中倾斜的一个面，右边是它在纹理上对应的矩形。</figcaption>
</figure>`;
```

收集所有面的法线和切向，按方向相似度去重（点积的绝对值大于 0.95 视为同一根轴）之后，我们可以得到三个方向，这就是立方体的三个局部轴。然而YSM作者出于某种原因将所有原始的Double都精度降级为了Float（包括所有Function框架里的也改了），导出预渲染出来的模型中的所有浮点精度会丢失，提取出的三个方向往往不完全正确，直接拿它们来计算会有误差，经过几次Transform后误差会被指数级地放大导致模型直接崩坏。

> 未经修正的方向直接参与计算，误差累积后模型崩坏

解决办法是使用[Gram-Schmidt正交化](https://en.wikipedia.org/wiki/Gram%E2%80%93Schmidt_process)。选取第一个方向作标准，把第二个方向里和它平行的成分去掉，剩下的就和它严格垂直了，第三个方向更简单，前两个叉乘一下就是。

处理完得到的三个方向就构成了正确的旋转。

```figure
const ink = tokens.text, muted = tokens.muted, good = colors[0], bad = colors[2];
const f = (n) => Math.round(n * 10) / 10;
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mul = (a, k) => a.map((x) => x * k);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const unit = (a) => mul(a, 1 / Math.hypot(...a));
const cross = ([a, b, c], [d, e, g]) => [b * g - c * e, c * d - a * g, a * e - b * d];
const view = (cx, cy, s) => ([x, y, z]) => [f(cx + s * (0.92 * x - 0.62 * z)), f(cy + s * (0.22 * x - 0.95 * y + 0.36 * z))];
const seg = (a, b, color, o = {}) =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:${color};stroke-width:${o.w ?? 1}${o.dash ? `;stroke-dasharray:${o.dash}` : ''}"/>`;
const arrow = (a, b, color, o = {}) => {
  const h = o.head ?? 8, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  const m = [f(b[0] - ux * h), f(b[1] - uy * h)], nx = -uy * h * 0.4, ny = ux * h * 0.4;
  return `<g style="opacity:${o.opacity ?? 1}">${seg(a, m, color, { w: o.w ?? 1.8, dash: o.dash })}` +
    `<path d="M${b[0]} ${b[1]}L${f(m[0] + nx)} ${f(m[1] + ny)}L${f(m[0] - nx)} ${f(m[1] - ny)}Z" style="fill:${color}"/></g>`;
};
const vec = ([x, y], name, i, color) => {
  const x0 = f(x - 7);
  return `<g style="fill:${color}"><text x="${x0}" y="${f(y + 5)}" style="font:italic 16px KaTeX_Math,serif">${name}</text>` +
    `<text x="${f(x0 + 8)}" y="${f(y + 9)}" style="font:11px KaTeX_Main,serif">${i}</text>` +
    `<path d="M${f(x0 + 0.5)} ${f(y - 8)}h8m-2.5 -2.3l2.5 2.3l-2.5 2.3" style="fill:none;stroke:${color};stroke-width:1"/></g>`;
};
const tip = (o, t, d = 16, dx = 0, dy = 0) => {
  const len = Math.hypot(t[0] - o[0], t[1] - o[1]);
  return [t[0] + ((t[0] - o[0]) / len) * d + dx, t[1] + ((t[1] - o[1]) / len) * d + dy];
};
const right = (P, u, v, color, s = 0.16) =>
  `<polyline points="${[mul(u, s), add(mul(u, s), mul(v, s)), mul(v, s)].map((p) => P(p).join(',')).join(' ')}" style="fill:none;stroke:${color};stroke-width:1"/>`;
const label = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.anchor ?? 'middle'}" style="fill:${o.color ?? ink};font-size:${o.size ?? 13}px${o.weight ? `;font-weight:${o.weight}` : ''}">${s}</text>`;

const a = [[0.1, -0.06, 1], [1, 0.12, 0.42], [0.2, 1, -0.24]].map(unit);
const e0 = a[0];
const r = sub(a[1], mul(e0, dot(a[1], e0)));
const e1 = unit(r);
const e2 = cross(e0, e1);

const H = 256, CY = 156, S = 80;
const panel = (cx, draw) => {
  const P = view(cx, CY, S);
  return draw(P, P([0, 0, 0]));
};
let body = '';
body += panel(120, (P, O) => a.map((v, i) => arrow(O, P(v), bad) + vec(tip(O, P(v)), 'a', i, bad)).join(''));
body += panel(360, (P, O) =>
  arrow(O, P(a[1]), bad, { opacity: 0.5 }) + vec(tip(O, P(a[1]), 6, 6, 14), 'a', 1, bad) +
  seg(P(a[1]), P(r), muted, { dash: '3 3' }) +
  arrow(O, P(e0), good) + vec(tip(O, P(e0)), 'e', 0, good) +
  arrow(O, P(e1), good) + vec(tip(O, P(e1)), 'e', 1, good) +
  right(P, e0, e1, good));
body += panel(600, (P, O) =>
  arrow(O, P(a[2]), bad, { opacity: 0.5, dash: '4 3' }) +
  [e0, e1, e2].map((v, i) => arrow(O, P(v), good) + vec(tip(O, P(v)), 'e', i, good)).join('') +
  right(P, e0, e1, good, 0.12) + right(P, e1, e2, good, 0.12) + right(P, e0, e2, good, 0.12));
body += [240, 480].map((x) => arrow([x - 12, CY], [x + 12, CY], muted, { w: 1.2, head: 6 })).join('');
body += [[120, '(a) 候选方向'], [360, '(b) 去掉平行分量'], [600, '(c) 叉乘补齐第三轴']]
  .map(([x, s]) => label(x, 26, s, { weight: 600, size: 14 })).join('');
body += [[120, '取自各面的法线和切向（误差已放大）'], [360, '第二轴与第一轴严格垂直'], [600, '三轴两两垂直，构成旋转 R']]
  .map(([x, s]) => label(x, H - 12, s, { color: muted, size: 12 })).join('');

const formulas = [
  String.raw`\vec e_0 = \dfrac{\vec a_0}{\lVert \vec a_0 \rVert}`,
  String.raw`\vec e_1 = \dfrac{\vec a_1 - (\vec a_1 \cdot \vec e_0)\,\vec e_0}{\lVert \vec a_1 - (\vec a_1 \cdot \vec e_0)\,\vec e_0 \rVert}`,
  String.raw`\vec e_2 = \vec e_0 \times \vec e_1`,
];
return `<figure>
<svg width="720" height="${H}" viewBox="0 0 720 ${H}" role="img" aria-label="Gram-Schmidt 正交化：三个不严格垂直的候选方向被修正成两两垂直的旋转基">${body}</svg>
<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 32px;margin-top:8px;font-size:15px">${formulas.map((t) => `<span>${tex(t)}</span>`).join('')}</div>
<figcaption>Gram-Schmidt修复浮点精度</figcaption>
</figure>`;
```

这里引入了几个新的问题，**三个方向分别对应哪根轴？正负号是什么？**

这确实是棘手的问题，但是很快我们找到了突破口，也就是Blockbench源码的[cube.js](https://github.com/JannisX11/blockbench/blob/master/js/outliner/types/cube.js)。

```js
scope.faces.north.uv = calcAutoUV('north', [0, 1], [1, 1]);
scope.faces.east.uv =  calcAutoUV('east',  [2, 1], [1, 1]);
scope.faces.south.uv = calcAutoUV('south', [0, 1], [-1, 1]);
scope.faces.west.uv =  calcAutoUV('west',  [2, 1], [-1, 1]);
scope.faces.up.uv =	   calcAutoUV('up',	   [0, 2], [-1, -1]);
scope.faces.down.uv =  calcAutoUV('down',  [0, 2], [-1, 1]);
```

> js/outliner/types/cube.js

`calcAutoUV`的第一个参数是面的朝向（Facing），第二个参数是U、V分别对应的轴（0=X，1=Y，2=Z），第三个参数是这两个方向的正负号。渲染时`CubeFace.UVToLocal()`再把UV坐标插值回三维顶点位置，示例：

```js
if (this.direction == 'east') {
    vector.x = to[0];
    vector.y = Math.lerp(to[1], from[1], lerp_y);   // V 增大 → Y 减小
    vector.z = Math.lerp(to[2], from[2], lerp_x);   // U 增大 → Z 减小
}
```

把这六个面代码整理出来，我们就得到了立方体每个面的UV方向表反查方案：

```cpp
static void get_expected_uv_dirs(Vector3D local_normal, Vector3D& exp_U, Vector3D& exp_V) {
    Vector3D n = round_vec(local_normal);
    if (n.x == -1) { exp_U = { 0, 0, 1 };  exp_V = { 0, -1, 0 }; return; }
    if (n.x ==  1) { exp_U = { 0, 0,-1 };  exp_V = { 0, -1, 0 }; return; }
    if (n.y ==  1) { exp_U = {-1, 0, 0 };  exp_V = { 0,  0,-1 }; return; }
    if (n.y == -1) { exp_U = {-1, 0, 0 };  exp_V = { 0,  0, 1 }; return; }
    if (n.z == -1) { exp_U = {-1, 0, 0 };  exp_V = { 0, -1, 0 }; return; }
    if (n.z ==  1) { exp_U = { 1, 0, 0 };  exp_V = { 0, -1, 0 }; return; }
}
```

最直接的方案就是逐个计算并打分，三根轴的排列有6种，正负号组合有8种，共48种候选，其中行列式为负的24种是镜像而不是旋转，直接排除。对剩下的24种分别生成Transform结果，把所有面的UV切向变换到局部空间，与Blockbench规范方向（上面那张表）做点积并按绝对值累加打分，取得分最高的那个，得分相同时，选欧拉角绝对值之和最小的。

至此，我们成功完全恢复了立方体的旋转。

### 恢复碰撞箱（Axis Aligned Bounding Box）

旋转$R$确定后，我们就获得了足够的条件推导碰撞箱，把3D世界空间中倾斜的顶点变换回局部空间。

3D世界空间里的顶点是可以任何方式分布的，即便我们知道这是一个立方体，也无法直接在3D世界空间里确定它的边界（Bounding）。但只要把每个顶点 $\vec{p}$ 用 $R^\top$ 反推，就能把它恢复到未旋转状态，在未旋转的局部状态下，所有顶点都恢复到轴对齐状态。YSM存的顶点坐标以方块为单位，计算前要先乘16换算成Blockbench的像素单位。

```figure
const ink = tokens.text, muted = tokens.muted, warn = tokens.error, good = colors[0];
const f = (n) => Math.round(n * 10) / 10;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const unit = (a) => a.map((x) => x / Math.hypot(...a));
const cross = ([a, b, c], [d, e, g]) => [b * g - c * e, c * d - a * g, a * e - b * d];
const SX = [0.92, 0, -0.62], SY = [0.22, -0.95, 0.36];
const toward = unit(cross(SY, SX));
const view = (cx, cy, s) => (p) => [f(cx + s * dot(SX, p)), f(cy + s * dot(SY, p))];
const seg = (a, b, color, o = {}) =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:${color};stroke-width:${o.w ?? 1}${o.dash ? `;stroke-dasharray:${o.dash}` : ''}${o.opacity ? `;opacity:${o.opacity}` : ''}"/>`;
const arrow = (a, b, color, o = {}) => {
  const h = o.head ?? 8, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  const m = [f(b[0] - ux * h), f(b[1] - uy * h)], nx = -uy * h * 0.4, ny = ux * h * 0.4;
  return seg(a, m, color, { w: o.w ?? 1.6 }) +
    `<path d="M${b[0]} ${b[1]}L${f(m[0] + nx)} ${f(m[1] + ny)}L${f(m[0] - nx)} ${f(m[1] - ny)}Z" style="fill:${color}"/>`;
};
const label = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.anchor ?? 'middle'}" style="fill:${o.color ?? ink};font-size:${o.size ?? 13}px${o.weight ? `;font-weight:${o.weight}` : ''}${o.italic ? ';font-style:italic;font-family:KaTeX_Math,serif;font-size:15px' : ''}">${s}</text>`;

const rad = Math.PI / 180;
const Rx = (t) => [[1, 0, 0], [0, Math.cos(t), -Math.sin(t)], [0, Math.sin(t), Math.cos(t)]];
const Ry = (t) => [[Math.cos(t), 0, Math.sin(t)], [0, 1, 0], [-Math.sin(t), 0, Math.cos(t)]];
const Rz = (t) => [[Math.cos(t), -Math.sin(t), 0], [Math.sin(t), Math.cos(t), 0], [0, 0, 1]];
const mm = (A, B) => A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
const mv = (M, v) => M.map((row) => dot(row, v));
const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const R = mm(mm(Ry(35 * rad), Rx(20 * rad)), Rz(-25 * rad));

const corners = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x, y, z]);
const faces = [];
for (let k = 0; k < 3; k++) {
  for (const s of [-1, 1]) {
    const [i, j] = [0, 1, 2].filter((t) => t !== k);
    const n = [0, 0, 0];
    n[k] = s;
    const quad = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
      const c = [...n];
      c[i] = a;
      c[j] = b;
      return c;
    });
    faces.push({ n, quad });
  }
}
const edges = [];
for (const c of corners) {
  for (let k = 0; k < 3; k++) {
    if (c[k] < 0) {
      const d = [...c];
      d[k] = 1;
      edges.push([c, d, k]);
    }
  }
}
const light = unit([-0.4, 1, 0.6]);
const cube = (P, M) => {
  const T = (p) => P(mv(M, p));
  const vis = (n) => dot(mv(M, n), toward) > 1e-6;
  const shown = ([a, , k]) => [0, 1, 2].filter((t) => t !== k).some((t) => {
    const n = [0, 0, 0];
    n[t] = a[t];
    return vis(n);
  });
  return edges.filter((e) => !shown(e)).map(([a, b]) => seg(T(a), T(b), muted, { dash: '3 3', opacity: 0.7 })).join('') +
    faces.filter(({ n }) => vis(n)).map(({ n, quad }) =>
      `<polygon points="${quad.map((p) => T(p).join(',')).join(' ')}" style="fill:${ink};fill-opacity:${(0.04 + 0.1 * Math.max(0, dot(mv(M, n), light))).toFixed(3)}"/>`).join('') +
    edges.filter(shown).map(([a, b]) => seg(T(a), T(b), ink, { w: 1.6 })).join('');
};
const axes = (P, names) =>
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((d, i) => {
    const end = P(d.map((x) => x * [2.1, 2.1, 3.2][i]));
    const o = P([0, 0, 0]);
    const len = Math.hypot(end[0] - o[0], end[1] - o[1]);
    return arrow(o, end, muted, { w: 1, head: 7 }) +
      label(f(end[0] + ((end[0] - o[0]) / len) * 12), f(end[1] + ((end[1] - o[1]) / len) * 12 + 5), names[i], { color: muted, italic: true });
  }).join('');

const H = 300, CY = 152, S = 42;
let body = '';

const PA = view(170, CY, S);
const world = corners.map((c) => mv(R, c));
const lo = [0, 1, 2].map((k) => Math.min(...world.map((w) => w[k])));
const hi = [0, 1, 2].map((k) => Math.max(...world.map((w) => w[k])));
const box = (c) => c.map((s, k) => (s < 0 ? lo[k] : hi[k]));
body += axes(PA, ['x', 'y', 'z']);
body += edges.map(([a, b]) => seg(PA(box(a)), PA(box(b)), warn, { dash: '5 4', opacity: 0.75 })).join('');
body += cube(PA, R);
const boxTop = Math.min(...corners.map((c) => PA(box(c))[1]));
body += label(170, f(boxTop - 8), '直接取 min / max 得到的框', { color: warn, size: 12 });

const PB = view(550, CY, S);
body += axes(PB, ['x′', 'y′', 'z′']);
body += cube(PB, I);
const minP = PB([-1, -1, -1]), maxP = PB([1, 1, 1]);
body += `<circle cx="${minP[0]}" cy="${minP[1]}" r="4" style="fill:${tokens.surface};stroke:${good};stroke-width:1.6"/>`;
body += `<circle cx="${maxP[0]}" cy="${maxP[1]}" r="4" style="fill:${good}"/>`;
body += label(f(minP[0] - 8), f(minP[1] - 8), 'min', { color: good, anchor: 'end', size: 13 });
body += label(f(maxP[0] + 9), f(maxP[1] + 16), 'max', { color: good, anchor: 'start', size: 13 });

body += arrow([318, CY], [398, CY], ink, { w: 1.6 });
body += `<g style="fill:${ink}"><text x="342" y="${CY - 14}" style="font:italic 17px KaTeX_Math,serif">R</text>` +
  `<text x="355" y="${CY - 22}" style="font:11px KaTeX_Main,serif">⊤</text>` +
  `<text x="366" y="${CY - 14}" style="font:italic 17px KaTeX_Math,serif">p</text>` +
  `<path d="M366.5 ${CY - 28}h8m-2.5 -2.3l2.5 2.3l-2.5 2.3" style="fill:none;stroke:${ink};stroke-width:1"/></g>`;

body += label(170, 24, '(a) 世界空间', { weight: 600, size: 14 }) + label(550, 24, '(b) 局部空间', { weight: 600, size: 14 });
body += label(170, H - 12, '顶点不轴对齐，直接取 min / max 会框大', { color: muted, size: 12 });
body += label(550, H - 12, '转回局部空间后轴对齐，min / max 就是碰撞箱', { color: muted, size: 12 });

const formulas = [
  String.raw`\vec q = R^{\top}\vec p`,
  String.raw`\text{size} = \vec q_{\max} - \vec q_{\min}`,
  String.raw`\text{pivot} = R\,\dfrac{\vec q_{\min} + \vec q_{\max}}{2}`,
  String.raw`\text{origin} = \text{pivot} - \tfrac{1}{2}\,\text{size}`,
];
return `<figure>
<svg width="720" height="${H}" viewBox="0 0 720 ${H}" role="img" aria-label="把旋转过的立方体顶点用 R 的转置变换回局部空间，轴对齐后取最小、最大坐标得到碰撞箱">${body}</svg>
<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 32px;margin-top:8px;font-size:15px">${formulas.map((t) => `<span>${tex(t)}</span>`).join('')}</div>
<figcaption>transform世界到局部碰撞箱</figcaption>
</figure>`;
```

然后问题就简单了，在三个轴上分别取最小和最大`Position(minXYZ， maxXYZ)`，就可以得到碰撞箱，两者之差就是`size`。再取碰撞箱的中点，用旋转$R$变换回世界空间，作为立方体的`pivot`。原始工程里的`pivot`只凭顶点是推不出来的，绕不同的点旋转，只要`origin`跟着调整，得到的顶点完全一样，所以取中点即可，渲染结果不变。把旋转矩阵按Blockbench的ZYX顺序（$R = R_z R_y R_x$）分解为欧拉角，就得到了`rotation`字段，最后的`origin`由`pivot`减去`size`的一半得到。

### 恢复所有UV

Blockbench中每个面的`uv`字段是一个起点加一个尺寸:`{u, v, u_size, v_size}`，在纹理图上框出一块矩形。

在用$R^\top$算出法线的局部空间之后，只需看它在哪个轴上最贴合，就能判断它属于哪一面，从而把读到的UV数据写到对应面。剩下的就是把该面的四个 UV 顶点拟合成矩形。取`min/max`然后将UV写回去即可。

```figure
const ink = tokens.text, muted = tokens.muted, cu = colors[0], cv = colors[2];
const f = (n) => Math.round(n * 10) / 10;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const add = (a, b) => a.map((x, i) => x + b[i]);
const mul = (a, k) => a.map((x) => x * k);
const unit = (a) => mul(a, 1 / Math.hypot(...a));
const cross = ([a, b, c], [d, e, g]) => [b * g - c * e, c * d - a * g, a * e - b * d];
const SX = [0.92, 0, -0.62], SY = [0.22, -0.95, 0.36];
const toward = unit(cross(SY, SX));
const view = (cx, cy, s) => (p) => [f(cx + s * dot(SX, p)), f(cy + s * dot(SY, p))];
const seg = (a, b, color, o = {}) =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:${color};stroke-width:${o.w ?? 1}${o.dash ? `;stroke-dasharray:${o.dash}` : ''}${o.opacity ? `;opacity:${o.opacity}` : ''}"/>`;
const arrow = (a, b, color, o = {}) => {
  const h = o.head ?? 7, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  const m = [f(b[0] - ux * h), f(b[1] - uy * h)], nx = -uy * h * 0.4, ny = ux * h * 0.4;
  return seg(a, m, color, { w: o.w ?? 1.8 }) +
    `<path d="M${b[0]} ${b[1]}L${f(m[0] + nx)} ${f(m[1] + ny)}L${f(m[0] - nx)} ${f(m[1] - ny)}Z" style="fill:${color}"/>`;
};
const both = (a, b, color) => arrow(a, b, color, { w: 1, head: 6 }) + arrow(b, a, color, { w: 1, head: 6 });
const label = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.anchor ?? 'middle'}" style="fill:${o.color ?? ink};font-size:${o.size ?? 13}px${o.weight ? `;font-weight:${o.weight}` : ''}">${s}</text>`;
const m = (s) => `<tspan style="font-family:KaTeX_Math,serif;font-style:italic">${s}</tspan>`;
const pair = (k) =>
  `(${m('u')}<tspan dy="4" style="font-size:10px">${k}</tspan><tspan dy="-4">, </tspan>${m('v')}<tspan dy="4" style="font-size:10px">${k}</tspan><tspan dy="-4">)</tspan>`;

const H = 296, CX = 185, CY = 140, S = 50;
const P = view(CX, CY, S);
const FACES = {
  east: { n: [1, 0, 0], u: [0, 0, -1], v: [0, -1, 0], at: [110, 30], end: 'start' },
  west: { n: [-1, 0, 0], u: [0, 0, 1], v: [0, -1, 0], at: [-110, -30], end: 'end' },
  up: { n: [0, 1, 0], u: [-1, 0, 0], v: [0, 0, -1], at: [0, -100], end: 'middle' },
  down: { n: [0, -1, 0], u: [-1, 0, 0], v: [0, 0, 1], at: [0, 116], end: 'middle' },
  north: { n: [0, 0, -1], u: [-1, 0, 0], v: [0, -1, 0], at: [100, -64], end: 'start' },
  south: { n: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0], at: [-100, 66], end: 'end' },
};
const AXIS = (n) => (n.find((x) => x) > 0 ? '+' : '−') + 'xyz'[n.findIndex((x) => x)];
const vis = (n) => dot(n, toward) > 1e-6;
const corners = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x, y, z]);
const edges = [];
for (const c of corners) {
  for (let k = 0; k < 3; k++) {
    if (c[k] < 0) {
      const d = [...c];
      d[k] = 1;
      edges.push([c, d, k]);
    }
  }
}
const shown = ([a, , k]) => [0, 1, 2].filter((t) => t !== k).some((t) => {
  const n = [0, 0, 0];
  n[t] = a[t];
  return vis(n);
});
const quad = (n) => {
  const k = n.findIndex((x) => x), [i, j] = [0, 1, 2].filter((t) => t !== k);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
    const c = [...n];
    c[i] = a;
    c[j] = b;
    return c;
  });
};
const light = unit([-0.4, 1, 0.6]);

let body = '';
body += edges.filter((e) => !shown(e)).map(([a, b]) => seg(P(a), P(b), muted, { dash: '3 3', opacity: 0.7 })).join('');
for (const { n } of Object.values(FACES)) {
  if (vis(n)) body += `<polygon points="${quad(n).map((p) => P(p).join(',')).join(' ')}" style="fill:${ink};fill-opacity:${(0.04 + 0.1 * Math.max(0, dot(n, light))).toFixed(3)}"/>`;
}
body += edges.filter(shown).map(([a, b]) => seg(P(a), P(b), ink, { w: 1.6 })).join('');
for (const [name, { n, u, v, at, end }] of Object.entries(FACES)) {
  const c = P(n), front = vis(n);
  const pos = [CX + at[0], CY + at[1]];
  const from = [pos[0] + (end === 'start' ? -4 : end === 'end' ? 4 : 0), pos[1] + (at[1] < 0 && end === 'middle' ? 6 : at[1] > 0 && end === 'middle' ? -16 : -4)];
  body += seg(from, c, front ? ink : muted, { dash: front ? '' : '3 3', opacity: front ? 0.6 : 0.8 });
  body += `<circle cx="${c[0]}" cy="${c[1]}" r="2" style="fill:${front ? ink : muted}"/>`;
  body += label(pos[0], pos[1], `${name} <tspan style="fill:${muted}">${AXIS(n)}</tspan>`, { anchor: end, color: front ? ink : muted });
  if (front) {
    const start = add(n, add(mul(u, -0.62), mul(v, -0.62)));
    const ue = P(add(start, mul(u, 1.15))), ve = P(add(start, mul(v, 1.15))), s0 = P(start);
    body += arrow(s0, ue, cu) + arrow(s0, ve, cv);
  }
}
body += arrow([96, H - 20], [122, H - 20], cu) + label(128, H - 15, 'U 切向', { anchor: 'start', size: 12 });
body += arrow([196, H - 20], [222, H - 20], cv) + label(228, H - 15, 'V 切向', { anchor: 'start', size: 12 });

const GX = 424, GY = 70, C = 12, COLS = 22, ROWS = 13;
let grid = '';
for (let i = 0; i <= COLS; i++) grid += seg([GX + i * C, GY], [GX + i * C, GY + ROWS * C], tokens.grid, { w: 0.6 });
for (let j = 0; j <= ROWS; j++) grid += seg([GX, GY + j * C], [GX + COLS * C, GY + j * C], tokens.grid, { w: 0.6 });
body += grid;
body += arrow([GX, GY - 12], [GX + COLS * C + 14, GY - 12], muted, { w: 1, head: 6 }) + label(GX + COLS * C + 22, GY - 8, m('u'), { color: muted, size: 15 });
body += arrow([GX - 12, GY], [GX - 12, GY + ROWS * C + 14], muted, { w: 1, head: 6 }) + label(GX - 12, GY + ROWS * C + 30, m('v'), { color: muted, size: 15 });
const x0 = GX + 6 * C, x1 = GX + 16 * C, y0 = GY + 3 * C, y1 = GY + 10 * C;
body += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" style="fill:${cu};fill-opacity:0.14;stroke:${cu};stroke-width:1.6"/>`;
body += [[x0 + 0.8, y0 - 0.9], [x1 - 0.7, y0 + 0.6], [x1 + 0.9, y1 - 0.8], [x0 - 0.6, y1 + 0.9]]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" style="fill:${ink}"/>`).join('');
body += label(x0 - 6, y0 - 8, pair('min'), { anchor: 'end', size: 14 });
body += label(x1 + 9, y1 + 5, pair('max'), { anchor: 'start', size: 14 });
body += both([x0, y1 + 14], [x1, y1 + 14], ink) + label((x0 + x1) / 2, y1 + 30, `Δ${m('u')}`, { size: 14 });
body += both([x0 - 14, y0 + 14], [x0 - 14, y1], ink) + label(x0 - 22, (y0 + y1) / 2 + 12, `Δ${m('v')}`, { anchor: 'end', size: 14 });

body += label(CX, 22, '(a) 局部空间的六个面', { weight: 600, size: 14 }) + label(GX + (COLS * C) / 2, 22, '(b) 纹理空间里的 UV 框', { weight: 600, size: 14 });
body += label(GX + (COLS * C) / 2, H - 15, '四个 UV 点取 min / max，得到起点和尺寸', { color: muted, size: 12 });

const fit = [
  String.raw`\text{face} = \arg\max_i \,\lvert (R^{\top}\vec n)_i \rvert`,
  String.raw`u_{\mathrm{start}} = u_{\min},\ \ v_{\mathrm{start}} = v_{\min}`,
  String.raw`u_{\mathrm{size}} = u_{\max} - u_{\min},\ \ v_{\mathrm{size}} = v_{\max} - v_{\min}`,
];
const mirror = String.raw`\vec T_u \cdot \vec e_u^{\,\mathrm{exp}} < 0 \;\Rightarrow\; u_{\mathrm{start}} \leftarrow u_{\max},\ \ u_{\mathrm{size}} \leftarrow -u_{\mathrm{size}}`;
const row = (html, style = '') =>
  `<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 32px;margin-top:8px;font-size:15px;${style}">${html}</div>`;
return `<figure>
<svg width="720" height="${H}" viewBox="0 0 720 ${H}" role="img" aria-label="左：立方体六个面的名字、法线方向和 Blockbench 约定的 U、V 切向，右：纹理空间里用四个 UV 点的最小、最大值拟合出 UV 框">${body}</svg>
${row(fit.map((t) => `<span>${tex(t)}</span>`).join(''))}
${row(`<span>镜像：</span><span>${tex(mirror)}</span><span>（V 同理）</span>`, `color:${tokens.error};column-gap:6px`)}
<figcaption>面的朝向和 U/V 方向按 Blockbench 的约定（y 轴向上，north 为 −z），和上面 <code>get_expected_uv_dirs</code> 的表一致</figcaption>
</figure>`;
```

### 完成恢复

现在我们获得了立方体恢复所需的全部数据：`origin`、`size`、`pivot`、`rotation`和各面的UV。骨骼（bone）本身的`pivot`和`rotation`不需要反推，YSM直接把它们存成了浮点数，读出来即可。要让Blockbench识别，还需要把这些装回Json里。在写回过程发现YSM内部使用的坐标系与Blockbench不完全一致，X 轴方向相反，且旋转的存储单位是弧度，这导致如果直接原样写回渲染就会崩坏。

> 坐标系未转换、直接写回时的渲染结果

所以需要进行一个简单转换（立方体反推出的`pivot`和`rotation`也做同样的处理）：

```cpp
b_json["pivot"] = { -parsedBone.pivot.x, parsedBone.pivot.y, parsedBone.pivot.z };
Vector3D rot = { -rad2deg(parsedBone.rotation.x),
                 -rad2deg(parsedBone.rotation.y),
                 +rad2deg(parsedBone.rotation.z) };
```

在进行简单转换之后，得出了标准的Blockbench立方体Json：

```json
{
  "origin":   [-4.0, 0.0, -4.0],
  "size":     [8.0, 8.0, 8.0],
  "pivot":    [0.0, 4.0, 0.0],
  "rotation": [0.0, 30.0, 0.0],
  "uv": {
    "north": { "uv": [16, 8],  "uv_size": [8, 8] },
    "east":  { "uv": [0, 8],   "uv_size": [8, 8] },
    "south": { "uv": [24, 8],  "uv_size": [8, 8] },
    "west":  { "uv": [8, 8],   "uv_size": [8, 8] },
    "up":    { "uv": [8, 0],   "uv_size": [8, 8] },
    "down":  { "uv": [16, 0],  "uv_size": [8, 8] }
  }
}
```

最终我们根据YSMJson里的文件结构，写出所有文件，打开Blockbench测试：

> 成功解析，模型正确，贴图正确，结构清晰

至此，即便是YSM V3中预渲染后的纯几何顶点，也可以被还原为可在Blockbench中正常打开、编辑、再导出的标准工程文件。这意味着YSM的完全编译，无原始工程方案在数学上并非不可逆，我们通过这套反渲染算法，成功还原了渲染成一团的顶点数据到工程。

## 历史版本

现在我们已经成功解密了V3的全套格式，然而，YSM 加密并非一蹴而就，而是历经了长期的演进与优化。

在V3之前，还有V1和V2两代格式，但是V1与V2时期的YSM早已被彻底攻破，模型直接被批量解密泄露，这也是YSM作者最终决定开源V1时代代码，并在1.2.0版本起把整个加密链路重写到Native层的直接原因。

如果我们要覆盖所有版本的解密方案，这些历史版本也是有研究的必要的，通过文件头特征可以快速判断版本归属。三代加密的文件都以YSGP这个magic number开头(`0x50475359`)。V1和V2直接放在文件偏移0，YSGP之后紧跟一个4字节大端整数标识crypto版本（1或2），V3在前面加了一个UTF-8 BOM(`EF BB BF`)，让YSGP出现在偏移3，后面接的是一段以0结尾的UTF-8文本头（也就是前面提到的`YSGPHeader`），文本头之后才是一个4字节小端整数3。

### V1 早期第一版加密

> 第一代YSGPHeader

V1的结构相当简单。文件头部8字节用来声明magic与crypto版本，接着16字节是一个AES-128密钥，但它并没有被使用（这可能是主要起到一个混淆目的），因为每个资源都有自己的加密密钥。再后面是资源条目大全，每个条目前面是资源名、加密数据长度、AES Key、AES IV，然后是AES-CBC加密的zlib压缩数据。

经过简单的分析即可探明结构：

```figure
const css = [
  '.ysm-l{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;font-size:13px;line-height:1.45;text-align:left}',
  '.ysm-sec+.ysm-sec{margin-top:18px}',
  '.ysm-sec__head{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;padding-bottom:6px;font-weight:600}',
  '.ysm-sec__head small{font-size:12px;font-weight:400;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-rows{border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.ysm-row{display:grid;grid-template-columns:150px 64px 84px minmax(0,1fr);align-items:baseline;gap:2px 12px;padding:6px 0}',
  '.ysm-row+.ysm-row{border-top:1px solid var(--mat-sys-outline-variant)}',
  '.ysm-name{font:600 12.5px/1.4 var(--app-font-mono);overflow-wrap:anywhere}',
  '.ysm-size{font:12px/1.4 var(--app-font-mono)}',
  '.ysm-type{font:12px/1.4 var(--app-font-mono);color:var(--mat-sys-on-surface-variant)}',
  '.ysm-desc{font-size:12.5px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-row--off>*{opacity:.5}',
  '.ysm-new{color:var(--mat-sys-primary)}',
  '@media (max-width:599px){.ysm-row{grid-template-columns:minmax(0,1fr) auto}.ysm-name{grid-area:1/1}.ysm-size{grid-area:1/2}.ysm-type{grid-area:2/1/3/3}.ysm-desc{grid-area:3/1/4/3}.ysm-desc:empty{display:none}}',
].join('');
const field = (name, size, type, note = '', o = {}) =>
  `<div class="ysm-row${o.off ? ' ysm-row--off' : ''}"><span class="ysm-name">${name}</span><span class="ysm-size">${size}</span>` +
  `<span class="ysm-type">${type}</span><span class="ysm-desc">${o.tag ? `<span class="ysm-new">${o.tag}：</span>` : ''}${note}</span></div>`;
const sec = (title, sub, rows) => `<div class="ysm-sec"><div class="ysm-sec__head">${title}<small>${sub}</small></div><div class="ysm-rows">${rows.join('')}</div></div>`;
return `<figure><style>${css}</style><div class="ysm-l">${[
  sec('Header', '24 字节', [
    field('Magic', '4 B', 'uint32 LE', '"YSGP" (0x50475359)'),
    field('Crypto Version', '4 B', 'uint32 BE', '1'),
    field('AES Key', '16 B', 'bytes', '未使用', { off: true }),
  ]),
  sec('Resources', '逐个资源排列', [
    field('NameLen', '4 B', 'uint32 BE'),
    field('FileName', 'NameLen', 'bytes'),
    field('DataLen', '4 B', 'uint32 BE'),
    field('AES Key', '16 B', 'bytes', 'AES Key'),
    field('IV', '16 B', 'bytes', 'AES-CBC IV'),
    field('EncryptedData', 'DataLen', 'bytes', 'Zlib Data'),
  ]),
].join('')}</div></figure>`;
```

每个文件都有自己的密钥，但是这两个字段都是明文写在条目里的，意味着解密这个资源只需要从条目里读出Key和IV，用标准的AES-CBC解密，再zlib解压，按照文件名写出即可。

随着社区解密方案的迅速发布，YSM 作者察觉到 V1 版已被完全破解。**索性顺水推舟**，将 V1 源码以 **[LgeacyYSM](https://github.com/YesSteveModel/LgeacyYSM)** 之名正式开源。

### V2 早期第二版加密

> 第二代YSGPHeader，可以看到条目名字已经使用Base64编码

V2其实和V1结构是差不多的，但是其密钥不再写死在文件里，而是有了派生方案，放一个32字节的EncryptedKey，这是经过派生密钥加密之后的真实密钥。要解密资源，需要先求出派生密钥，再用派生密钥解出真实密钥，最后才能解密资源数据。

派生流程为：
```figure
const css = [
  '.ysm-l{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;font-size:13px;line-height:1.45;text-align:left}',
  '.ysm-chain{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px 8px}',
  '.ysm-node{padding:4px 10px;border:1px solid var(--mat-sys-outline);font:12px/1.5 var(--app-font-mono);white-space:nowrap}',
  '.ysm-edge{display:inline-flex;flex-direction:column;align-items:stretch;gap:3px;max-width:130px;font-size:12px;line-height:1.35;text-align:center;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-mono{font-family:var(--app-font-mono)}',
  '.ysm-arrow{position:relative;height:1px;min-width:44px;background:currentColor}',
  '.ysm-arrow::after{content:"";position:absolute;right:-1px;top:-4px;border-style:solid;border-width:4.5px 0 4.5px 7px;border-color:transparent transparent transparent currentColor}',
].join('');
const node = (t) => `<span class="ysm-node">${t}</span>`;
const edge = (t) => `<span class="ysm-edge"><span>${t}</span><span class="ysm-arrow"></span></span>`;
return `<figure><style>${css}</style><div class="ysm-l ysm-chain">${[
  node('EncryptedData'),
  edge('MD5'),
  node('16 字节摘要'),
  edge('后 8 字节，<br>大端为 long'),
  node('seed'),
  edge('<span class="ysm-mono">JavaRandom(seed)<wbr>.nextBytes(16)</span>'),
  node('RandomKey'),
].join('')}</div></figure>`;
```

由于在任何不安全随机数只要你知道随机种子都是可以预测的，JavaRandom并不是安全的随机数生成器，只要知道种子，输出就完全确定，而这里的种子来自文件里的数据，所以RandomKey是可以算出来的。用RandomKey以AES-128-CBC（IV就是条目里的IV）解密EncryptedKey即可得出原始Key，再用它解密资源。这个版本的资源条目名字使用Base64编码而不是明文，解码后写出即可。

结构和V1差异不大，也是很容易探明：

```figure
const css = [
  '.ysm-l{box-sizing:border-box;width:720px;max-width:100%;margin:0 auto;font-size:13px;line-height:1.45;text-align:left}',
  '.ysm-sec+.ysm-sec{margin-top:18px}',
  '.ysm-sec__head{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;padding-bottom:6px;font-weight:600}',
  '.ysm-sec__head small{font-size:12px;font-weight:400;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-rows{border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.ysm-row{display:grid;grid-template-columns:150px 64px 84px minmax(0,1fr);align-items:baseline;gap:2px 12px;padding:6px 0}',
  '.ysm-row+.ysm-row{border-top:1px solid var(--mat-sys-outline-variant)}',
  '.ysm-name{font:600 12.5px/1.4 var(--app-font-mono);overflow-wrap:anywhere}',
  '.ysm-size{font:12px/1.4 var(--app-font-mono)}',
  '.ysm-type{font:12px/1.4 var(--app-font-mono);color:var(--mat-sys-on-surface-variant)}',
  '.ysm-desc{font-size:12.5px;color:var(--mat-sys-on-surface-variant)}',
  '.ysm-row--off>*{opacity:.5}',
  '.ysm-new{color:var(--mat-sys-primary)}',
  '@media (max-width:599px){.ysm-row{grid-template-columns:minmax(0,1fr) auto}.ysm-name{grid-area:1/1}.ysm-size{grid-area:1/2}.ysm-type{grid-area:2/1/3/3}.ysm-desc{grid-area:3/1/4/3}.ysm-desc:empty{display:none}}',
].join('');
const field = (name, size, type, note = '', o = {}) =>
  `<div class="ysm-row${o.off ? ' ysm-row--off' : ''}"><span class="ysm-name">${name}</span><span class="ysm-size">${size}</span>` +
  `<span class="ysm-type">${type}</span><span class="ysm-desc">${o.tag ? `<span class="ysm-new">${o.tag}：</span>` : ''}${note}</span></div>`;
const sec = (title, sub, rows) => `<div class="ysm-sec"><div class="ysm-sec__head">${title}<small>${sub}</small></div><div class="ysm-rows">${rows.join('')}</div></div>`;
return `<figure><style>${css}</style><div class="ysm-l">${[
  sec('Header', '24 字节', [
    field('Magic', '4 B', 'uint32 LE', '"YSGP" (0x50475359)'),
    field('Crypto Version', '4 B', 'uint32 BE', '2'),
    field('AES Key', '16 B', 'bytes', '未使用', { off: true }),
  ]),
  sec('Resources', '重复至文件结束', [
    field('NameLen', '4 B', 'uint32 BE'),
    field('FileName', 'NameLen', 'Base64'),
    field('DataLen', '4 B', 'uint32 BE'),
    field('EncKeyLen', '4 B', 'uint32 BE', '固定为 0x20 (32)', { tag: 'V2 新增' }),
    field('EncryptedKey', '32 B', 'bytes', '需经派生链解密才能得到 RealKey', { tag: 'V2 新增' }),
    field('IV', '16 B', 'bytes', 'AES-CBC IV'),
    field('EncryptedData', 'DataLen', 'bytes', 'Zlib Data'),
  ]),
].join('')}</div></figure>`;
```

至此我们已经成功分析了YSM V1 V2 V3 (及全部子格式)的加密手段，并且有恢复到原始Blockbench工程的方案。

## 网络协议分析

如果只看.ysm文件的解密，我们其实只看到了YSM安全机制的一半。单纯解密本地ysm文件还不够，因为有些模型只在服务端有，下发给客户端的只是一个加密的cache文件，加密流程也和前面谈到的不完全一样。

YSM的网络通讯基于自定义载荷包（`ServerboundCustomPayloadPacket`/`ClientboundCustomPayloadPacket`），我们可以在`Connection`（也叫`NetworkManager`）的Netty通道中注册一个自定义Handler，直接得到Packet的Object，也就可以得到Packet的原始数据。

观察进入服务器之后服务端发来的第一个包，发现也是加密的，它的密钥必须是已知的，否则通讯无法建立。从服务端的writePacket部分打断点，可以一路追踪到Native方法，从中可以看到一个56字节的硬编码常量：

```figure
const bytes = [
  0x0f, 0xc7, 0x7e, 0xf3, 0xf4, 0xb8, 0x35, 0x3a, 0xa2, 0xba, 0x7f, 0xd3, 0x17, 0x79, 0x46, 0x8e,
  0x65, 0x42, 0xd0, 0x98, 0x8a, 0x9b, 0xb0, 0x19, 0x80, 0x4f, 0x81, 0x56, 0x36, 0x6a, 0x12, 0x62,
  0xbe, 0x0e, 0xe5, 0xad, 0x47, 0x01, 0xd4, 0x5e, 0xe4, 0xeb, 0xfb, 0x36, 0xcb, 0x47, 0x42, 0x98,
  0xf9, 0xe5, 0x7a, 0x5c, 0x3c, 0xdb, 0x2c, 0x76,
];
const KEY = 32;
const css = [
  '.hx-wrap{width:fit-content;max-width:100%;margin:0 auto;font:12.5px/1.75 var(--app-font-mono)}',
  '.hx{display:grid;grid-template-columns:auto auto auto;column-gap:24px;padding:4px 0;border-top:1px solid var(--mat-sys-outline);border-bottom:1px solid var(--mat-sys-outline)}',
  '.hx--8{display:none}',
  '.hx-head{color:var(--mat-sys-on-surface-variant)}',
  '.hx-off{color:var(--mat-sys-on-surface-variant)}',
  '.hx-bytes{display:grid;column-gap:1ch;white-space:nowrap}',
  '.hx--16 .hx-bytes{grid-template-columns:repeat(16,max-content)}',
  '.hx--16 .hx-bytes>:nth-child(9){margin-left:1ch}',
  '.hx--8 .hx-bytes{grid-template-columns:repeat(8,max-content)}',
  '.hx-ascii{color:var(--mat-sys-on-surface-variant);white-space:pre}',
  '.hx-iv{color:var(--mat-sys-primary)}',
  '.hx-legend{margin-top:8px;font-size:12px;color:var(--mat-sys-on-surface-variant)}',
  '@media (max-width:599px){.hx--16{display:none}.hx--8{display:grid}}',
].join('');
const hex = (n, w = 2) => n.toString(16).toUpperCase().padStart(w, '0');
const esc = (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c] ?? c;
const view = (per) => {
  const head = `<span class="hx-head"></span><span class="hx-head hx-bytes">${Array.from({ length: per }, (_, i) => `<span>${hex(i)}</span>`).join('')}</span><span class="hx-head"></span>`;
  let rows = '';
  for (let o = 0; o < bytes.length; o += per) {
    const row = bytes.slice(o, o + per);
    const cells = row.map((b, i) => `<span${o + i >= KEY ? ' class="hx-iv"' : ''}>${hex(b)}</span>`).join('');
    const ascii = row.map((b) => (b >= 0x20 && b < 0x7f ? esc(String.fromCharCode(b)) : '.')).join('');
    rows += `<span class="hx-off">${hex(o, 8)}</span><span class="hx-bytes">${cells}</span><span class="hx-ascii">${ascii}</span>`;
  }
  return `<div class="hx hx--${per}">${head}${rows}</div>`;
};
return `<figure><style>${css}</style><div class="hx-wrap">${view(16)}${view(8)}` +
  `<div class="hx-legend">00–1F：XChaCha20 Key（32 字节）　<span class="hx-iv">20–37：IV（24 字节）</span></div></div></figure>`;
```

56字节正好是XChaCha20所需的32字节Key加24字节IV。验证后确认，网络包复用了模型解密的XChaCha20和MT19937 XOR，但有几处不同：XChaCha20固定30轮，不做逐块的链式更新，包尾8字节是CityHash64校验值（种子`0xEE6FA63D570BD77B`），开头的随机填充长度只取低7位。解密之后是一个PacketId（VarInt）加数据的结构，PacketId为0x01的包里是一个56字节密钥，这就是S2C的密钥，这个密钥使用同样的流程解密客户端的回复，就可以得到PacketId 0x02和一个56字节密钥，这是C2S的密钥，之后所有通讯各走各的密钥来加密，流程仍然是这一套。

### 服务端模型下发

走完握手和密钥交换流程之后，客户端会向服务端请求模型(PacketId 0x04)，服务端通过 PacketId 0x05 分片回传。这一对包的结构相对常规，uuid索引模型，然后按chunk切片，带上偏移量和长度，客户端按偏移量拼回完整文件并且存为cache文件。

但是这个拼接出来的文件看起来也是加密的而非明文，查看Packet Log，PacketId 0x03中又进行了一次密钥对下发（我们称之为`ServerCacheKey`和`ClientCacheKey`），观察后发现，服务端下发的模型数据和落地的`cache`文件其实不一样：下发的模型是用`ServerCacheKey`加密的，客户端收到后先用`ServerCacheKey`解出明文，再用`ClientCacheKey`重新加密一遍才落盘。

仔细思考一下，这看似迷惑的操作其实是一种反拷贝措施。`ServerCacheKey`在每次会话中由服务端控制，`ClientCacheKey`是某个客户端专用的，两者都不会直接出现在硬盘上。cache文件里只有用`ClientCacheKey`加密过的密文，而`ClientCacheKey`在逻辑上绑定到客户端，服务器确认是同一个客户端之后才会下发。就算有人把cache文件完整拷贝到另一台机器，没有同一个客户端的`ClientCacheKey`，这些文件就无法解密。

再回到模型本身：截获的下发数据用`ServerCacheKey`解密，落盘的cache文件用`ClientCacheKey`解密。cache文件开头是几个VarInt字段（其中一个是format），末尾8字节是CityHash64校验值（种子`0xF346451E53A22261`），还要再和由文件名、密钥派生出的两个值异或，所以改了文件名的cache也通不过校验，中间部分同样经过魔改XChaCha20（种子`0xD1C3D1D13A99752B`）、MT19937 XOR和随机填充，解开之后即可得出明文，结构和标准的加密YSM无异，只是没有`YSGPHeader`，但是这个不是必要的，复用前面的解密流程，即可完成解密服务端模型。

## 研究成果

至此，我们完成了对YSM三代加密格式与网络通讯协议的完整逆向。

我们的还原方案覆盖了YSM自项目诞生以来的全部加密格式：V1(标准 AES-CBC + zlib)、V2(增加 MD5 + JavaRandom 派生层)、以及 V3 全部子版本(`format < 4`、`4 ≤ format ≤ 15`、`format > 15`)。任意一份历史或当前的.ysm文件我们都可以处理。

针对YSM V3中模型被预渲染为纯顶点、工程层结构被完全擦除的情况，我们设计并实现了一套链式推导方案，从只剩法线、顶点位置和UV的数据中恢复出origin、size、pivot、rotation与六面UV框，导出可在Blockbench中正常打开、编辑、再导出的标准工程。这意味着YSM的完全编译、无原始工程的保护技术在数学上并非不可逆。

我们梳理了YSM的Custom Payload通道协议，还原了硬编码引导密钥、会话密钥握手、Packet 1~5的作用，并解开了ServerCacheKey/ClientCacheKey双层加密对客户端本地缓存的复制保护。这意味着我们不仅能解密本地文件，也能截获并解密所有服务端按需下发的模型。

基于上述全部研究成果，本团队实现并开源了我们的项目：**YSMParser**——独立的YSM文件解析器，从加密`.ysm`文件出发，完整执行解密、解压、反序列化、反渲染、Json装配的全流程，输出Blockbench工程目录。
