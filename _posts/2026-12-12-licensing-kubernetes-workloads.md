---
layout: post
title: "Kubernetes and Helm Licensing: Patterns and Working Code"
description: "How to license software that runs in customer Kubernetes clusters: license Secrets, floating seats per pod, signed offline files and an in-cluster license server, with tested samples."
author:
  name: NetLicensing
  url: https://netlicensing.io
image:
  url: /img/blog/netlicensing-kubernetes-licensing-hero.png
  alt: "Licensing software in Kubernetes clusters you don't run"
tags:
  - "Kubernetes"
  - "Helm"
  - "Software Licensing"
  - "Floating Licensing"
  - "Air-Gapped Licensing"
  - "NetLicensing"
sitemap:
  images:
    - /img/blog/netlicensing-kubernetes-licensing-hero.png
    - /img/blog/netlicensing-kubernetes-licensing-checkpoints.png
    - /img/blog/netlicensing-kubernetes-licensing-routes.png
    - /img/blog/netlicensing-kubernetes-licensing-floating-seats.png
last_modified_at: 2026-12-12
---

A customer installs your Helm chart on a Friday. By Monday an autoscaler has turned three replicas into thirty, in a cluster you have never seen and may not be able to reach. How many of those did they pay for?

Helm packages and deploys software, and Kubernetes runs it. Neither one knows anything about commercial licenses, so every vendor builds that part. It helps to keep two words apart: *licensing* is the legal right to use the software, and *enforcement* is the code that checks it.

**Before you start**

- Docker, `kubectl`, Helm, OpenSSL and a Kubernetes cluster (k3d or kind is enough).
- A NetLicensing vendor account ([register](https://ui.netlicensing.io/#/register){:target="_blank"}{:rel="noopener"}). To try the calls first, the public demo account (user `demo`, password `demo`) works too.
- Floating needs the Premium plan or higher; the offline file and the hook use a Subscription module.

## Key takeaways

- Take the license from a Secret the customer creates. Keep it out of Helm values.
- Check it in the component that delivers the feature. A gate in the chart or operator alone can be skipped.
- For autoscaled replicas, floating seats fit well: each pod takes one and gives it back.
- Where the cluster can't reach you, use a signed file or a license server inside the network.
- Expiry should block new capacity or premium features, not stop workloads that are already running.

## Where should the license check live?

Your software passes through four steps before it does useful work in a customer's cluster: the image is downloaded, the chart is installed, an operator (if you ship one) creates the pods, and the application runs. You can check the license at any of them. What differs is how easily a customer can get around the check.

![Diagram: four places to check a license. A private registry, a pre-install hook and an operator gate can each be bypassed without touching the software; a check inside the application can only be bypassed by modifying the program]({{ "/img/blog/netlicensing-kubernetes-licensing-checkpoints.png" | relative_url }})

**Private image registry.** Only customers with a credential can download your images and updates. It controls distribution, not use: an image that has been pulled or mirrored keeps running after the contract ends.

**Pre-install hook.** A short Job checks the license before Helm installs anything. Customers get an early, readable error instead of a half-working installation. Anyone can switch hooks off with `--no-hooks`.

**Operator gate.** Your operator refuses to create the workload until a valid license is present, and can report the license state where administrators look for it. A customer who writes their own Deployment manifest never meets the operator.

**Check in your code.** The application asks for a license answer and withholds the paid feature without one. Getting around this means changing your program.

So use the first three for convenience and clear error messages, and put the check that protects your revenue in the application.

> A license check is only as strong as the part a customer can't remove.

Wherever the check runs, it needs something trustworthy to check. A bare license key in a Secret proves little, because anyone can type a string. License data written into Helm values only changes at the next upgrade. An answer that is validated online or signed by you avoids both problems.

## Three routes with NetLicensing

[NetLicensing](https://netlicensing.io) is the license management service from Labs64. You define your products and what each customer bought, and your application asks whether a given customer may use it. The application can get that answer in three ways, depending on what the customer's network allows.

![Diagram: with online validation the application asks NetLicensing and receives a signed answer. With a signed offline file you send the file, it is stored in a Kubernetes Secret and the application verifies it. With the NetLicensing Agent, data is exported, carried in and imported, and the application asks the Agent inside the cluster]({{ "/img/blog/netlicensing-kubernetes-licensing-routes.png" | relative_url }})

| Question | Online validation | Signed offline file | NetLicensing Agent |
|---|---|---|---|
| Does the cluster need internet? | Yes | No | No |
| When does a renewal take effect? | At the next check | When the customer installs your new file | After you export and they import |
| Do floating seats work? | Yes | No | Yes |
| What has to be run? | Nothing extra | Nothing extra | The Agent, inside the cluster |
| Which plan? | Depends on the licensing model | Depends on the licensing model | Select |

**Start with online validation** if the cluster can reach NetLicensing. It is the least work, and renewals and revocations arrive without anyone doing anything.

**Use a signed file** for an isolated site with a simple entitlement, such as a yearly subscription. The price is that every change means sending a new file.

**Run the Agent** when an isolated site has many pods or needs floating seats. You get the live behavior of the cloud, and in exchange there is a server to operate and data to carry across.

### Which licensing model fits?

Choose the [licensing model](https://netlicensing.io/wiki/licensing-models) by what appears on your price list:

| You charge for | Model | How it works in a cluster |
|---|---|---|
| Replicas running at once | [Floating](https://netlicensing.io/wiki/floating) | Each pod borrows a seat and returns it |
| Clusters | [Node-Locked](https://netlicensing.io/wiki/node-locked) | The `kube-system` namespace UID identifies the cluster |
| Editions or features | [Multi-Feature](https://netlicensing.io/wiki/multi-feature) | The answer lists which features are on |
| A time period | [Subscription](https://netlicensing.io/wiki/subscription) | The answer carries an expiry date, with an optional grace period |
| Amount used | [Pay-per-Use](https://netlicensing.io/wiki/pay-per-use) | Usage is recorded on each check, so it needs a connection |

Floating, Node-Locked and Pay-per-Use need the Premium plan or higher. Subscription is on every plan, and Multi-Feature starts with Basic. See [pricing]({{ "/pricing/" | relative_url }}).

## One floating seat per pod

The example sells two seats and deploys three replicas. Each pod uses its own name as the session ID.

![Diagram: pods A and B check out the two floating seats, pod C is refused, and pod C gets a seat after pod A checks in]({{ "/img/blog/netlicensing-kubernetes-licensing-floating-seats.png" | relative_url }})

You need:

- a product with a Floating module (`maxCheckoutValidity` of 120 seconds works for this example) and a license with `maxSessions=2`
- a licensee for the customer
- an [API key](https://netlicensing.io/wiki/security) with the role `ROLE_APIKEY_LICENSEE` and your RSA private key attached, so responses are [signed](https://netlicensing.io/wiki/signing-the-response)

The samples use the official [Python client](https://netlicensing.io/wiki/python-software-licensing). There are [client libraries](https://netlicensing.io/wiki/client-libraries) for Java, .NET, PHP, JavaScript and others too, though not all of them verify signatures.

### Create the keys

Put all the files of this article into one folder. Start with an RSA key pair:

```sh
openssl genpkey -algorithm RSA -out rsa_private.pem -pkeyopt rsa_keygen_bits:2048
openssl rsa -in rsa_private.pem -pubout -out public.pem
```

Then create the API key with the private key attached. The response contains the new key in its `number` property:

```sh
curl -X POST https://go.netlicensing.io/core/v2/rest/token \
  -u "YOUR_USERNAME:YOUR_PASSWORD" -H "Accept: application/xml" \
  -d "tokenType=APIKEY&apiKeyRole=ROLE_APIKEY_LICENSEE" \
  --data-urlencode privateKey@rsa_private.pem
export NETLICENSING_API_KEY="THE_NUMBER_FROM_THE_RESPONSE"
```

`public.pem` goes into your image. Keep `rsa_private.pem` to yourself.

### Build the image and deploy

Save this as `seat.py`. It checks out a seat, starts your application, renews the seat and checks it back in:

```python
"""Hold one floating seat while your application runs."""
import os, signal, subprocess, sys, threading
from pathlib import Path

from netlicensing import NetLicensingClient, NetLicensingError, ValidationParameters

LICENSEE, MODULE = os.environ["NLIC_LICENSEE"], os.environ["NLIC_MODULE"]
SESSION = os.environ["POD_NAME"]
PUBLIC_KEY = Path(__file__).with_name("public.pem").read_bytes()  # built into the image
client = NetLicensingClient()  # reads NETLICENSING_API_KEY


def seat(action):
    parameters = ValidationParameters(
        product_module_parameters={MODULE: {"sessionId": SESSION, "action": action}})
    result = client.validate(LICENSEE, parameters, public_key=PUBLIC_KEY)
    module = result.by_product_module(MODULE)
    return module is not None and module.is_valid()


if not seat("checkOut"):
    sys.exit("license: no free seat")
print(f"license: seat checked out for {SESSION}", flush=True)

app = subprocess.Popen(sys.argv[1:])
signal.signal(signal.SIGTERM, lambda *_: app.terminate())
stopped = threading.Event()


def renew():
    while not stopped.wait(60):  # keep below maxCheckoutValidity
        try:
            if not seat("checkOut"):
                print("license: seat not renewed", flush=True)
        except NetLicensingError as error:  # outage: keep the application running
            print(f"license: renewal failed: {error}", flush=True)


threading.Thread(target=renew, daemon=True).start()
try:
    code = app.wait()
finally:
    stopped.set()
    seat("checkIn")
    print("license: seat returned", flush=True)
sys.exit(code)
```

The image also carries `offline_check.py` and `license_check.py`, both listed further down. Save them into the same folder before you build, then save this as `Dockerfile`. The only thing installed on top of Python is the NetLicensing client, and both versions are pinned:

```dockerfile
FROM python:3.15.3-alpine3.25
RUN pip install --no-cache-dir "netlicensing-client[xmldsig]==1.1.1"
WORKDIR /opt/app
COPY seat.py license_check.py offline_check.py public.pem ./
ENTRYPOINT ["python", "-u", "/opt/app/seat.py"]
# Replace with the command that starts your application
CMD ["sleep", "3600"]
```

The deployment only has to pass in the pod name, the API key and two numbers. Save it as `deployment.yaml` and replace `ACME-ACME` and `ACME-FLOAT` with your licensee and module numbers:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: acme-worker
spec:
  replicas: 3
  strategy:
    rollingUpdate: {maxSurge: 0, maxUnavailable: 1}
  selector:
    matchLabels: {app: acme-worker}
  template:
    metadata:
      labels: {app: acme-worker}
    spec:
      containers:
        - name: worker
          image: acme/worker:1.0
          env:
            - name: POD_NAME
              valueFrom:
                fieldRef: {fieldPath: metadata.name}
            - name: NETLICENSING_API_KEY
              valueFrom:
                secretKeyRef: {name: acme-license, key: apiKey}
            - {name: NLIC_LICENSEE, value: ACME-ACME}
            - {name: NLIC_MODULE, value: ACME-FLOAT}
```

```sh
docker build -t acme/worker:1.0 .
kubectl create secret generic acme-license --from-literal=apiKey="$NETLICENSING_API_KEY"
kubectl apply -f deployment.yaml
kubectl logs -l app=acme-worker --prefix
```

Your cluster has to be able to get the image: push it to your registry, or load it directly (`k3d image import acme/worker:1.0`, or `kind load docker-image acme/worker:1.0`).

We ran this on a local k3d cluster against the NetLicensing API. Two pods logged `seat checked out`. The third logged `no free seat`, and Kubernetes kept restarting it.

Three things to get right:

- **Renew before the seat expires.** `maxCheckoutValidity` must be longer than the 60 seconds between renewals. It is also how long a crashed pod keeps its seat.
- **Watch rolling updates.** By default Kubernetes starts a new pod before stopping an old one, and the new pod finds no free seat. `maxSurge: 0` avoids that.
- **Decide what an outage means.** This script keeps a running application alive if renewal fails, but won't start a new one without a seat.

## A signed file for offline clusters

For a cluster with no connection, download a validation file for that customer, signed with your private key, from the Management Console or with `forOfflineUse=true` on validate. This example uses a second module, `ACME-SUB`, with the Subscription model:

```sh
curl -X POST https://go.netlicensing.io/core/v2/rest/licensee/ACME-ACME/validate \
  -u "apiKey:$NETLICENSING_API_KEY" -H "Accept: application/xml" \
  -d "forOfflineUse=true" -o offline-validation.xml
```

The customer stores the file in a Secret:

```sh
kubectl create secret generic acme-offline-license \
  --from-file=validation.xml=./offline-validation.xml
```

The same image can check it with no network at all. This is `offline_check.py`:

```python
"""Check a signed validation file without any network access."""
import os, sys
from pathlib import Path

from netlicensing import NetLicensingSignatureError
from netlicensing.xmldsig import verify_validation_file

PUBLIC_KEY = Path(__file__).with_name("public.pem").read_bytes()

try:
    result = verify_validation_file(Path(sys.argv[1]).read_bytes(), PUBLIC_KEY)
except NetLicensingSignatureError as error:
    sys.exit(f"license: rejected: {error}")

module = result.by_product_module(os.environ["NLIC_MODULE"])
if module is None or not module.is_valid():
    sys.exit("license: no valid subscription")
print("license: file accepted")
```

```sh
docker run --rm --network none -e NLIC_MODULE=ACME-SUB -v "$PWD:/d" \
  --entrypoint python acme/worker:1.0 /opt/app/offline_check.py /d/offline-validation.xml
```

It accepted a freshly signed file. After we changed the licensee number inside the file, it printed `license: rejected`.

The file is a snapshot, so renewals and revocations need a new one. Nothing is written back, which rules out floating check-outs and pay-per-use. Your code compares `expires` with the local clock. Compile the public key into the image: if it sits next to the file, a customer can swap both.

## An in-cluster license server

The [NetLicensing Agent](https://netlicensing.io/wiki/netlicensing-agent) answers the same validation requests as the cloud, so you only change the client's base URL, for example to `http://agent-host:8080/rest`. It also handles floating seats offline. Its documentation doesn't describe signed responses, so don't count on `public_key` verification there.

```sh
# On a connected machine
java -jar netlicensing-agent.jar --action=export-assets \
  --nlic.username=YOUR_USERNAME --nlic.password=YOUR_PASSWORD \
  --licensees=YOUR_LICENSEE_NUMBER --serial-number=YOUR_SMARTCARD_SERIAL --output=./transfer

# Inside the isolated network
java -jar netlicensing-agent.jar --action=import-assets --input=./transfer
java -jar netlicensing-agent.jar --action=run-agent-offline --port=8080
```

These commands follow the documentation; we didn't run the Agent for this article. Before you put it in a pod, plan for:

- a Java 8 runtime, one instance and a persistent volume for its `database/` directory
- TLS in front of it, because it serves plain HTTP
- cloning risk if you use `--without-card`, which gives up the smart card protection
- [limitations after a repeated import](https://netlicensing.io/wiki/netlicensing-agent): floating sessions reset and pay-per-use quantities are lost

NetLicensing doesn't publish a Helm chart, container image or operator for the Agent, so the packaging is yours.

## Keeping it honest in production

**Secrets.** Helm stores the values you pass in release Secrets, so a key given with `--set` ends up there. Kubernetes keeps Secrets unencrypted in etcd by default. Accept an `existingSecret` name, recommend encryption at rest, never log license contents and narrow who can read it (apply with `kubectl apply -f rbac.yaml`):

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: read-acme-license
rules:
  - apiGroups: [""]
    resources: ["secrets"]
    resourceNames: ["acme-license"]
    verbs: ["get"]
```

**An early warning at install.** A `pre-install` hook can stop `helm install` when there's no valid subscription. The same image carries `license_check.py`. Run it against a product that has only the Subscription module (the reason is below):

```python
"""Exit with an error unless the customer has a valid subscription."""
import os, sys
from pathlib import Path

from netlicensing import NetLicensingClient

PUBLIC_KEY = Path(__file__).with_name("public.pem").read_bytes()

with NetLicensingClient() as client:
    result = client.validate(os.environ["NLIC_LICENSEE"], public_key=PUBLIC_KEY)

module = result.by_product_module(os.environ["NLIC_MODULE"])
if module is None or not module.is_valid():
    sys.exit("license: no valid subscription")
print("license: subscription is valid")
```

The chart needs three files. The first is `Chart.yaml`:

```yaml
apiVersion: v2
name: acme
version: 0.1.0
```

The second is `templates/license-check.yaml`:

{% raw %}
```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: {{ .Release.Name }}-license-check
  annotations:
    "helm.sh/hook": pre-install
    "helm.sh/hook-delete-policy": before-hook-creation,hook-succeeded
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: check
          image: acme/worker:1.0
          command: ["python", "/opt/app/license_check.py"]
          env:
            - name: NETLICENSING_API_KEY
              valueFrom:
                secretKeyRef: {name: {{ .Values.license.existingSecret }}, key: apiKey}
            - {name: NLIC_LICENSEE, value: "{{ .Values.license.licensee }}"}
            - {name: NLIC_MODULE, value: "{{ .Values.license.module }}"}
```
{% endraw %}

The third is `values.yaml`, with your own licensee and module numbers:

```yaml
# values.yaml
license:
  existingSecret: acme-license   # created by the customer
  licensee: ACMESUB-ACME
  module: ACMESUB-SUB
```

With the `acme-license` Secret in place, run `helm install acme .` in the chart folder.

In our test, a module number with no valid license made Helm report `INSTALLATION FAILED`. So did a network error, so tell customers what the hook needs to reach. Treat it as a convenience only, since `helm install --no-hooks` skips it.

One trap: if the product also has a Floating module, a call without a `sessionId` makes the client raise an error even when the subscription is fine. Our check uses a subscription-only product.

**Expiry.** Report the state where operators will see it, keep existing workloads running and block new capacity. A cached result stays usable until its `ttl`.

**Privacy.** A cluster UID or pod name is enough to identify a deployment. Keep licensee numbers opaque and personal data out of custom properties.

## Questions people ask

### How do you license software in a Helm chart?

Let the customer create a Secret with the license or API key, pass only its name in the chart values, and validate inside the application.

### Can you license software in an air-gapped Kubernetes cluster?

Yes. Use a signed offline file for a single workload, or the NetLicensing Agent for many clients and floating seats.

### How do you stop extra replicas from running unlicensed?

Give each pod a floating session ID and refuse to start the application when check-out fails.

### Does NetLicensing have a Kubernetes operator?

No. It provides the validation API, signed files, the Agent and client libraries. The Kubernetes integration is yours.

## Try it on your own cluster

The samples above need a product, a license and an API key. [Register a free vendor account](https://ui.netlicensing.io/#/register){:target="_blank"}{:rel="noopener"} to explore the API, then check [pricing]({{ "/pricing/" | relative_url }}) for the plan that includes your model.

<div style="text-align:center;margin:36px 0">
  <a href="{{ "/pricing/" | relative_url }}" style="background:#E14817;color:#fff;padding:16px 40px;border-radius:6px;font-size:20px;font-weight:700;text-decoration:none;display:inline-block">Compare plans</a>
</div>

*Happy Licensing!*
