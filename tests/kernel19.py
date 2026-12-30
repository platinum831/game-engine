import ctypes as c
import sys
dll=c.CDLL(sys.argv[1])
dll.positions.restype=dll.links.restype=c.POINTER(c.c_double)
dll.solve.argtypes=[c.c_int,c.c_int,c.c_double]
p=dll.positions()
b=dll.links()
p[6]=p[13]=1
p[7]=p[10]=2
for i,v in enumerate([0,1,1,10000,0,1,0,2,0,0]): b[i]=v
assert dll.solve(2,1,.01)==4
assert abs(p[0]-1/3)<1e-10 and abs(p[7]-5/3)<1e-10
assert dll.solve(351,1,.01)==-1
print("Native C++ two-body constraint and bounds passed")
